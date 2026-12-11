// Gemini Decision 1, the decision model in Google's cloud.
// This file runs on the server, where the API key is.
import { GoogleGenAI } from '@google/genai';

/**
 * Sends a phrase to Gemini and returns its answer.
 *
 * @param phrase - What the person said, like "My tooth hurts".
 * @param allFloors - Every floor of the building: [ { id, number, name, description, closed } ].
 * @returns The answer: { id, label, confidence, probabilities, tokens }.
 */
export async function decide( phrase, allFloors ) {
	// You write this function in the workshop.
	// The client is the object that calls Google with your key. Nothing is sent yet.
	const gemini = new GoogleGenAI( {
		apiKey: process.env.GEMINI_API_KEY,
		// The Decisions API only exists in the beta version of Google's API.
		apiVersion: 'v1beta',
	} );

	// create() sends one request to Google and waits for the decision.
	// Gemini keeps nothing between requests. Every request carries the phrase, the question and the floors.
	const decision = await gemini.decisions.create( {
		model: 'gemini-decision-1',
		input: phrase,
		questions: {
			// The name of the question. Gemini gives the answer back under this name.
			destination: {
				// The model picks one option of a choice question.
				type: 'choice',
				// What the model has to find out about the phrase.
				instructions: 'A person gets into the elevator of a building and says where they are going. Which floor do they want to go to?',
				// Every floor is one option, made of its id and the text the model compares the phrase with.
				criteria: Object.fromEntries( allFloors.map( ( floor ) => [
					floor.id,
					`Floor ${floor.number}, ${floor.name}. ${floor.description}`,
				] ) ),
			},
		},
	} );

	// Gemini gives one answer for each question, under the question's name. It calls the option it picked `choice`.
	const { choice, confidence, probabilities } = decision.answers.destination;

	// The same four fields Chrome's model returns, plus the tokens.
	return {
		id: 'destination',
		label: choice,
		confidence,
		probabilities,
		// Google charges for the input tokens of each call. The Console turns them into the price of this call.
		tokens: decision.usage.total_input_tokens,
	};
}
