import { GoogleGenAI, Type } from "@google/genai";
import { SmartBookingResult, AppointmentType } from '../types';

// Initialize Gemini Client
// In a real app, ensure process.env.API_KEY is defined.
// The runtime environment injects the key.
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export const findPlaceFromQuery = async (query: string): Promise<{ name: string; address: string; mapLink: string } | null> => {
  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: `Find the location details for: "${query}"`,
      config: {
        tools: [{ googleMaps: {} }],
      }
    });

    const candidate = response.candidates?.[0];
    const chunks = candidate?.groundingMetadata?.groundingChunks;

    if (chunks) {
      for (const chunk of chunks) {
        if (chunk.maps) {
           const mapData = chunk.maps;
           // Extract data based on standard Maps Grounding response structure
           if (mapData.uri) {
             return {
               name: mapData.title || query,
               address: mapData.formattedAddress || mapData.title || '',
               mapLink: mapData.uri
             };
           }
        }
      }
    }
    return null;
  } catch (error) {
    console.error("Maps grounding failed", error);
    return null;
  }
}

export const parseBookingRequest = async (prompt: string): Promise<SmartBookingResult | null> => {
  try {
    // 1. First pass: Extract structured data from natural language
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: prompt,
      config: {
        systemInstruction: `You are a helpful scheduling assistant for a hairstylist.
        Extract booking details from the user's natural language request.
        The hairstylist has these modes: 'SALON', 'WEDDING_ONSITE', and 'BRIDAL_TRIAL'.
        - 'WEDDING_ONSITE': If the request mentions a wedding day, venue, or travel.
        - 'BRIDAL_TRIAL': If the request mentions a "trial" or "bridal trial".
        - 'SALON': Standard appointments.
        If the request mentions other people helping (e.g. "with Sarah", "assisted by Mike"), extract them as extractedStylists.
        Return the result in JSON format.
        Current Year: ${new Date().getFullYear()}
        `,
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            title: { type: Type.STRING, description: "A short title for the event e.g. 'Haircut for Jane'" },
            clientName: { type: Type.STRING },
            date: { type: Type.STRING, description: "YYYY-MM-DD format" },
            time: { type: Type.STRING, description: "HH:mm format (24hr)" },
            durationMinutes: { type: Type.INTEGER, description: "Estimated duration in minutes" },
            type: { type: Type.STRING, enum: [AppointmentType.SALON, AppointmentType.WEDDING_ONSITE, AppointmentType.BRIDAL_TRIAL] },
            location: { type: Type.STRING },
            notes: { type: Type.STRING },
            extractedStylists: { 
              type: Type.ARRAY, 
              items: { type: Type.STRING },
              description: "List of other stylists/assistants mentioned"
            }
          }
        }
      }
    });

    let result: SmartBookingResult | null = null;
    if (response.text) {
      result = JSON.parse(response.text) as SmartBookingResult;
    }

    // 2. Second pass: Enhance with Google Maps Grounding if a location is detected
    if (result && result.location) {
        const mapDetails = await findPlaceFromQuery(result.location);
        if (mapDetails) {
            result.location = mapDetails.name; // Use formal name from Maps
            result.locationUrl = mapDetails.mapLink;
            
            // If it's an on-site event, pre-fill venue address details
            if (result.type === AppointmentType.WEDDING_ONSITE) {
                if (!result.weddingDetails) {
                    result.weddingDetails = {
                        brideCount: 1,
                        bridesmaidCount: 0,
                        flowerGirlCount: 0,
                        venueAddress: mapDetails.address,
                        additionalStylists: []
                    };
                } else {
                    result.weddingDetails.venueAddress = mapDetails.address;
                }
            }
        }
    }

    return result;

  } catch (error) {
    console.error("Error parsing booking request with Gemini:", error);
    return null;
  }
};

export const checkConflictsWithAI = async (
  newAppt: string,
  existingSchedule: string
): Promise<{ hasConflict: boolean; message: string }> => {
  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: `
        New Booking Request: ${newAppt}
        Current Schedule for that day: ${existingSchedule}

        Analyze if there is a time conflict.
        Also consider travel time if it is a WEDDING_ONSITE event.
        Return JSON.
      `,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            hasConflict: { type: Type.BOOLEAN },
            message: { type: Type.STRING, description: "Friendly warning message explaining the conflict or confirming availability." }
          }
        }
      }
    });
     if (response.text) {
      return JSON.parse(response.text);
    }
    return { hasConflict: false, message: "Could not analyze." };
  } catch (error) {
    return { hasConflict: false, message: "AI Analysis failed." };
  }
}