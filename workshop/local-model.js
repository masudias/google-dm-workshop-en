// EmbeddingGemma, the decision model that runs on this computer inside Chrome.
// This file runs in the browser. Nothing the person says leaves the computer.

// Chrome takes a moment to prepare the model for a list of floors. The same model answers every phrase until the floors change.
let model;
// The floors the model was made for, as text.
let modelFloors;

/**
 * Sends a phrase to Chrome's decision model and returns its answer.
 *
 * @param phrase - What the person said, like "My tooth hurts".
 * @param allFloors - Every floor of the building: [ { id, number, name, description, closed } ].
 * @returns The answer: { id, label, confidence, probabilities }.
 */
export async function decide( phrase, allFloors ) {
	// A model is made for one list of floors. A list that changed needs a new model.
	if ( modelFloors !== JSON.stringify( allFloors ) ) {
		// The model of the old floors is not needed anymore. destroy() lets Chrome free its memory.
		model?.destroy();

		// create() prepares a model for one question. The question has one option for every floor.
		model = await DecisionModel.create( {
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

		// The next call compares its floors with this text.
		modelFloors = JSON.stringify( allFloors );
	}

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
