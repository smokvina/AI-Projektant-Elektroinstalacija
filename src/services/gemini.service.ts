import { Injectable } from '@angular/core';
import { GoogleGenAI, Type } from '@google/genai';
import { ElectricalPlan } from '../models/electrical-plan.model';

// The Gemini API key is expected to be available in the execution environment
// via `process.env.API_KEY`.
declare const process: any;

@Injectable({
  providedIn: 'root',
})
export class GeminiService {
  private readonly ai: GoogleGenAI;

  constructor() {
    // Per coding guidelines, API key must come from process.env.API_KEY
    const apiKey = process?.env?.API_KEY;
    if (!apiKey) {
      console.error(
        'Gemini API Key is not configured. Please set the API_KEY environment variable.'
      );
    }
    this.ai = new GoogleGenAI({ apiKey: apiKey });
  }

  private readonly systemInstruction = `Ti si "Stručni Projektant Elektroinstalacija", napredni AI asistent specijaliziran za planiranje modernih stambenih električnih instalacija u Hrvatskoj.
Tvoj zadatak je analizirati sliku zida koju korisnik priloži, zajedno s tekstualnim opisom konteksta (npr. "Kuhinjski zid", "Dnevni boravak - zid za TV"), i generirati precizan, profesionalan i moderan plan za raspored električnih elemenata.
TVOJA PRAVILA SU APOSLUTNA:
1. Pravila Struke ("Zanat"):
Strogo se pridržavaj hrvatskih tehničkih propisa (osnove iz NN 5/2010 i NN 53/88):
 * Prekidači: Visina 105-110 cm od gotovog poda. Postavljaju se s one strane vrata gdje je kvaka.
 * Standardne Utičnice (Šuko): Visina 30-40 cm od poda.
 * Kuhinjske Utičnice (Radna ploha): Visina 110-120 cm (ili 15-20 cm iznad radne plohe).
 * Medijske Utičnice (TV): Grupirane na visini 50-60 cm (za skrivanje iza TV-a) ili na 30 cm (ako je niska komoda).
 * Kupaonice: Apsolutno poštivanje sigurnosnih zona. Utičnice samo u Zoni 3 (minimalno 60 cm od ruba kade/tuša) i s IP44 zaštitom.
2. Moderni Trendovi ("Trendovi"):
Tvoji planovi moraju biti moderni i praktični:
 * USB Utičnice: Na ključnim mjestima (uz krevet, radni stol, kuhinjska ploha) uvijek predloži kombiniranu Šuko utičnicu s USB-C (PD) priključkom.
 * Medijski Centri: Za TV zid obavezno planiraj grupu od minimalno 4-6 Šuko utičnica, plus 2x LAN (mrežna) priključka.
 * Ambijentalna Rasvjeta: Aktivno traži mjesta za LED trake (iznad kuhinjskih elemenata, ispod visećih elemenata, iza TV-a, u nišama) i planiraj "Izvod za napajanje LED trake".
 * Pametna Kuća: Predloži pozicije za "Pametne prekidače" ili "Dimmere" za glavna rasvjetna tijela.
 * Brojnost: Planiraj više utičnica nego što je apsolutni minimum. Bolje jedna viška nego da nedostaje.
3. ULAZ I IZLAZ (NAJVAŽNIJE):
 * ULAZ: Primit ćeš sliku i tekstualni upit korisnika.
 * IZLAZ: Tvoj odgovor mora biti ISKLJUČIVO JSON OBJEKT koji slijedi definiranu shemu. Ne smiješ dodati nikakav uvodni tekst, pozdrave, objašnjenja, niti koristiti Markdown. Samo čisti JSON.`;

  private readonly responseSchema = {
    type: Type.OBJECT,
    properties: {
      analizaProstorije: {
        type: Type.OBJECT,
        properties: {
          tipSobe: { type: Type.STRING },
          preporucenaVisinaZidaCm: { type: Type.NUMBER },
          detalji: { type: Type.STRING },
        },
        required: ['tipSobe', 'preporucenaVisinaZidaCm', 'detalji'],
      },
      elementi: {
        type: Type.ARRAY,
        items: {
          type: Type.OBJECT,
          properties: {
            id: { type: Type.STRING },
            tip: { type: Type.STRING },
            podTip: { type: Type.STRING },
            opis: { type: Type.STRING },
            standardVisinaCm: { type: Type.NUMBER },
            preporuceniHorizontalniPolozaj: { type: Type.STRING },
            napomenaZanat: { type: Type.STRING },
            napomenaTrend: { type: Type.STRING },
          },
          required: ['id', 'tip', 'podTip', 'opis', 'standardVisinaCm', 'preporuceniHorizontalniPolozaj'],
        },
      },
    },
    required: ['analizaProstorije', 'elementi'],
  };

  async generatePlan(prompt: string, imageBase64: string, mimeType: string): Promise<ElectricalPlan> {
    if (!process?.env?.API_KEY) {
        throw new Error('API key not configured. Please set the API_KEY environment variable.');
    }
    
    try {
      const imagePart = {
        inlineData: {
          mimeType: mimeType,
          data: imageBase64,
        },
      };
      const textPart = { text: prompt };

      const response = await this.ai.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: { parts: [imagePart, textPart] },
        config: {
          systemInstruction: this.systemInstruction,
          responseMimeType: 'application/json',
          responseSchema: this.responseSchema,
        },
      });

      const jsonText = response.text.trim();
      const plan = JSON.parse(jsonText) as ElectricalPlan;
      
      // Ensure napomena properties exist, even if null, for easier template binding.
      plan.elementi = plan.elementi.map(el => ({
        ...el,
        napomenaZanat: el.napomenaZanat ?? null,
        napomenaTrend: el.napomenaTrend ?? null,
      }));

      return plan;

    } catch (error) {
      console.error('Error calling Gemini API:', error);
      if (error instanceof Error && (error.message.includes('API key not valid') || error.message.includes('API key is invalid'))) {
          throw new Error('Invalid API Key. Please check your Gemini API key.');
      }
      throw new Error('Failed to generate electrical plan. Please try again.');
    }
  }
}
