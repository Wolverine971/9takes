// src/lib/types/questionInvites.ts
//
// Shapes the personal question links send to the browser. The server side is
// src/lib/server/questionInvites.ts.

/** A take as the two people on a link see it. */
export type InviteTake = { id: number; comment: string; createdAt: string };

/** The link this visitor arrived on (or already answered through). */
export type InviteFrom = {
	inviteId: string;
	senderName: string;
	/** True once this visitor's take is recorded against the link. */
	linked: boolean;
	/** The sender's take. Null until the visitor has answered (answer before you see). */
	senderTake: InviteTake | null;
};

/** One person who answered through the visitor's own link. */
export type InviteAnswer = { id: number; name: string | null; take: InviteTake };

/** The visitor's own link for a question. */
export type InviteMine = {
	inviteId: string;
	senderName: string;
	/** False when "they answered" emails to this address are turned off. */
	notices: boolean;
	answers: InviteAnswer[];
};

/** What the server already knows about this visitor as a sender, to skip the form. */
export type InviteSenderHint = {
	name: string | null;
	/** Masked, e.g. "d•••@gmail.com". Null when no address is on file. */
	emailHint: string | null;
	signedIn: boolean;
};

export type QuestionInviteContext = {
	from: InviteFrom | null;
	mine: InviteMine | null;
	sender: InviteSenderHint | null;
};

/** One sent question on the "your people" page. */
export type PeopleEntry = {
	inviteId: string;
	sentAt: string;
	senderName: string;
	notices: boolean;
	question: { text: string; url: string };
	myTake: InviteTake | null;
	answers: InviteAnswer[];
};
