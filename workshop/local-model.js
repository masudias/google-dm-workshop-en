// EmbeddingGemma, the decision model that runs on this computer inside Chrome.
// This file runs in the browser. Nothing the person says leaves the computer.

/**
 * Sends a phrase to Chrome's decision model and returns its answer.
 *
 * @param phrase - What the person said, like "My tooth hurts".
 * @param allFloors - Every floor of the building: [ { id, number, name, description, closed } ].
 * @returns The answer: { id, label, confidence, probabilities }.
 */
export async function decide( phrase, allFloors ) {
	// You write this function in the workshop.
	// create() prepares a model for one question. The question has one option for every floor.
	const model = await DecisionModel.create( {
		// The phrases come in English.
		expectedInputs: [ { type: 'text', languages: [ 'en' ] } ],
		questions: [
			{
				// The name of the question. Chrome gives the answer back under this name.
				id: 'destination',
				// The model picks one option of a choice question.
				type: 'choice',
				// What the model has to find out about the phrase.
				prompt: 'A person gets into the elevator of a building and says where they are going. Which floor do they want to go to?',
				// Every floor is one option, made of its id and the text the model compares the phrase with.
				options: allFloors.map( ( floor ) => ( {
					label: floor.id,
					description: `Floor ${floor.number}, ${floor.name}. ${floor.description}`,
				} ) ),
			},
		],
	} );

	// decide() asks the question about this phrase. Chrome gives one answer for each question, under the question's id.
	const answers = await model.decide( phrase );
	const { id, label, confidence, probabilities } = answers.destination;

	// The page and the rules use these four fields.
	return {
		id,
		label,
		confidence,
		probabilities,
	};
}


