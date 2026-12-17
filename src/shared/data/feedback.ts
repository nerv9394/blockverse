// The developer's answers to notes in the public world's 意見箱 (owner 2026-12-18: 「定期查呢個公開世界的留言板，回覆 bug fix
// 同收集意見，like github comment」). The box lives in the room server's world; Claude reads it from /feedback, fixes or
// notes what it says, and answers here by the note's number, so every copy of the game shows the answer under that note
// once the new build is out. Newest answer last. Status words: 已收到 / 修好了 / 會做 / 考慮中 / 不打算做 / 問清楚.
export interface FeedbackReply { status: string; text: string; date: string }

export const FEEDBACK_REPLIES: Record<number, FeedbackReply[]> = {
};
