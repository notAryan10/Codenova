import axios from 'axios';

const OLLAMA_URL = 'http://localhost:11434/api';

export const generateResponse = async (prompt, model = 'llama3') => {
  try {
    const response = await axios.post(`${OLLAMA_URL}/generate`, {
      model,
      prompt,
      stream: false,
    });
    return response.data.response;
  } catch (error) {
    console.error('Ollama API Error:', error);
    throw new Error('Failed to connect to Ollama. Ensure it is running at localhost:11434', { cause: error });
  }
};

export const chatWithContext = async (userQuery, context = {}, model = 'llama3') => {
  const { currentFile, code, selection, openFiles } = context;
  const filesList = openFiles && openFiles.length ? openFiles.join('\n') : 'No other files open';

  const contextPrompt = `
Current File: ${currentFile || 'None'}
Open Files:
${filesList}

Selection:
${selection || 'No active selection'}

File Content:
${code || 'No file open'}

Question:
${userQuery}

You are CodeNova, an expert AI developer assistant. Help the user with their code in the context of the provided workspace.
`;

  return await generateResponse(contextPrompt, model);
};

export const inlineEdit = async (instruction, selectedCode, fileContent, fileName, model = 'llama3') => {
  const prompt = `
You are CodeNova AI, an expert code refactoring assistant.
File: ${fileName || 'Untitled'}

Full Content for Context:
${fileContent || 'Empty'}

User Instruction: "${instruction}"

Selected Code to Modify:
${selectedCode || 'No selection'}

TASK: 
Return ONLY the modified version of the "Selected Code". 
Do NOT include markdown code blocks, do NOT include explanations, do NOT include the surrounding context. 
Just the raw, updated code that will replace the selection.
`;

  return await generateResponse(prompt, model);
};

export const composerPlan = async (instruction, fileList, rootPath, model = 'llama3') => {
  const prompt = `
You are CodeNova AI, a project-wide code architect.
User Instruction: "${instruction}"

Project Structure:
${fileList.map(f => f.path).join('\n')}

TASK:
1. Identify WHICH files need to be modified or created to fulfill the instruction.
2. For EACH file, provide the COMPLETE new content.

FORMAT:
Return your response as a valid JSON array of objects:
[
  { "path": "absolute/path/to/file", "content": "Full new file content here" },
  ...
]

Rules:
- Return ONLY the JSON. No markdown, no explanations.
- Paths MUST match the provided project structure.
- If a new file is needed, use a plausible absolute path within the project.
`;

  const response = await generateResponse(prompt, model);
  try {
    // Attempt to extract JSON if the model included any conversational text
    const jsonMatch = response.match(/\[[\s\S]*\]/);
    return JSON.parse(jsonMatch ? jsonMatch[0] : response);
  } catch (error) {
    console.error('Failed to parse Composer plan:', response);
    throw new Error('AI returned an invalid plan format. Please try again.', { cause: error });
  }
};
