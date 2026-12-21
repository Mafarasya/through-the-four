import { requireTeamRole } from "../cursor/identity.js";

export const ANSWER_LABELS = {
  lanjut: "lanjut, sayang",
  pelan: "lanjut, tapi kita omongin pelan-pelan",
  waktu: "aku butuh waktu dulu"
};

export function answerStage(identity) {
  return identity?.verified && identity.stage === "preview" ? "preview" : "production";
}

export function canReadAnswers(identity) {
  if (!identity?.verified || identity.kind !== "person") return false;
  if (identity.appVisibility === "private") return true;
  if (identity.appVisibility === "team") {
    const admin = requireTeamRole(identity, ["admin"]);
    return !(admin instanceof Response);
  }
  return false;
}

export function privateHeaders() {
  return {
    "cache-control": "private, no-store"
  };
}
