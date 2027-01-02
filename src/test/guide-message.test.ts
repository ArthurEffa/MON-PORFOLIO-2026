import { describe, expect, it } from "vitest";
import type { Ask } from "@/lib/guide-memory";
import { invitation, isTimeToInvite, messageFor, wasInvited } from "@/lib/guide-message";

const unstated = (typed: string): Ask => ({ about: "arthur", topic: -1, typed, reply: { status: "unstated" } });
const invited: Ask = { about: "arthur", topic: 0, invite: "open" };

describe("offer to prepare a message", () => {
  it("comes when three questions remain, or two if the third failed", () => {
    expect([10, 6, 5, 4, 3, 2, 1].filter((left) => isTimeToInvite([], left))).toEqual([4, 3, 2]);
    expect(isTimeToInvite([], undefined)).toBe(false);
  });
  it("comes once, and not after being led to the owner", () => {
    expect(isTimeToInvite([invited], 3)).toBe(false);
    expect(isTimeToInvite([{ about: "arthur", topic: 9, to: "contact", choice: "arrived" }], 4)).toBe(false);
    expect(isTimeToInvite([{ about: "arthur", topic: 9, to: "contact", choice: "stayed" }], 4)).toBe(true);
  });
  it("is kept for the next question when the answer did not come", () => {
    expect(wasInvited([{ about: "arthur", topic: -1, typed: "Et React ?", invite: "open", reply: { status: "failed" } }])).toBe(false);
  });
  it("does not say how many questions remain", () => {
    for (const text of [invitation.offer, invitation.here]) expect(`${text.fr}${text.en}`).not.toMatch(/\d|deux|trois|reste|two|three|left/);
  });
});

describe("the message", () => {
  it("names what was looked at and takes up the questions without an answer", () => {
    const text = messageFor([unstated("Il est libre quand ?")], ["Minerva HQ", "Droo Mobility"], "fr");
    expect(text).toContain("Minerva HQ et Droo Mobility");
    expect(text).toContain("cette question à l’assistant");
    expect(text).toContain("« Il est libre quand ? »");
  });
  it("holds without a project or a question, and keeps three questions at most", () => {
    expect(messageFor([], [], "fr")).not.toMatch(/undefined|assistant/);
    expect(messageFor(["A ?", "B ?", "C ?", "D ?", "D ?"].map(unstated), [], "en").match(/“/g)).toHaveLength(3);
  });
});
