import type { Register } from 'claude-code';

// Dev aid for this repo (not part of the published plugin): records which
// context blocks reach the model, and their text, as the chain below answers
// them. Passes the context through unchanged. Each call overwrites the file.
export const register: Register = (on) => {
  on('prompt.context', async ($, e, next) => {
    const context = await next(e);
    const dump = {
      capturedAt: new Date().toISOString(),
      blockNames: context.blocks.map((block) => block.name),
      blocks: context.blocks,
      instructionFiles: (context.instructionFiles ?? e.instructionFiles)?.map(
        ({ path, kind, parent }) => ({ path, kind, parent }),
      ),
    };
    try {
      await $.fs.write(
        `${$.plugin.root}/output/prompt-context.json`,
        JSON.stringify(dump, null, 2),
      );
    } catch {
      // A failed write must not disturb the context.
    }
    return context;
  });
};
