export interface GenerateBatchRequest {
    subject: string;
    learnerLevel: 'Standard' | 'Advanced';
    prevTopic?: string;
    coreText: string;
    nextTopic?: string;
}

export interface GenerateBatchResponse {
    videoPrompt: string;
    slidePrompt: string;
    infographicPrompt: string;
}

export interface RefinePromptRequest {
    originalText: string;
    contentType: 'Video Script' | 'Slide Deck' | 'Infographic';
    focusArea: string;
}

export interface RefinePromptResponse {
    refinedPrompt: string;
}
