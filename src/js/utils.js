import { encode } from 'gpt-tokenizer';

export function getTotalTokenCount(messages) {
  return messages.map(getMessageTokenCount).reduce((a, b) => a + b, 0);
}

export function splitForSummary(messages, maxTokens) {
  const messageTokens = getTotalTokenCount(messages);
  const surplus = messageTokens - maxTokens;
  const messagesToSummarize = [];
  const messagesToKeep = [...messages];

  while (getTotalTokenCount(messagesToSummarize) < surplus) {
    messagesToSummarize.push(messagesToKeep.shift());
  }

  return {
    messagesToSummarize,
    messagesToKeep,
  };
}

function getMessageTokenCount(message) {
  return encode(message.content).length;
}
