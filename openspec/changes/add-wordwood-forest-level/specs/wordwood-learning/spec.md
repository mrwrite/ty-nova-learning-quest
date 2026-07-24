## ADDED Requirements

### Requirement: Wordwood content is level- and character-specific

The game SHALL store at least 20 new first-grade language-arts questions for Nova and 20 new fifth-grade language-arts questions for Ty outside Phaser scenes, with globally unique IDs, level, character, grade, subject, skill, prompt, choices, answer, explanation, and difficulty metadata.

#### Scenario: Question corpus is validated

- **WHEN** development validation runs across all banks
- **THEN** at least 120 globally unique valid questions exist and every Wordwood item matches its level, character, grade, and language-arts subject

### Requirement: Short original passages are supported

The question model and overlay SHALL support an optional short passage field using original or safely public-domain content.

#### Scenario: Passage question is displayed

- **WHEN** a selected Wordwood question contains a passage
- **THEN** the passage appears separately from the prompt and remains readable at supported viewport sizes

### Requirement: Nova receives first-grade language arts

Nova's Wordwood bank SHALL use concise familiar vocabulary across phonics, rhyming, high-frequency words, simple meaning, nouns and verbs, capitalization, punctuation, sentence order, completion, and direct comprehension.

#### Scenario: Nova opens the Word Gate

- **WHEN** Nova activates the Word Gate
- **THEN** only Nova's first-grade Wordwood questions are selected

### Requirement: Ty receives fifth-grade language arts

Ty's Wordwood bank SHALL balance original short-passage comprehension, vocabulary, morphology, figurative language, grammar, usage, punctuation, and editing at a manageable fifth-grade level.

#### Scenario: Ty opens the Word Gate

- **WHEN** Ty activates the Word Gate
- **THEN** only Ty's fifth-grade Wordwood questions are selected

### Requirement: Word Gate is supportive and safe

The Word Gate SHALL pause gameplay, present three non-duplicate questions, allow unlimited retries with explanations, preserve health on academic mistakes, open after three correct answers, and resume only through the intended action.

#### Scenario: Player selects an incorrect answer

- **WHEN** the answer is not correct
- **THEN** the same question remains incomplete, health does not change, and encouraging explanatory feedback is shown

#### Scenario: Player completes three questions

- **WHEN** three distinct session questions have each received a correct answer
- **THEN** the Word Gate visibly opens and gameplay can safely resume
