import { createContext, useContext, useEffect, useMemo, useState } from "react";

const KEY = "sf-spine-acting-role";

export const SYNTHETIC_IDENTITIES = [
  {
    id: "sub-01",
    name: "Synthetic Submitter (S-01)",
    role: "Submitter",
    note: "May submit evidence and start simulated processing. Cannot review or authorise decisions.",
  },
  {
    id: "rev-01",
    name: "Synthetic Reviewer (R-01)",
    role: "Reviewer",
    note: "May assess, correct and record decisions against a requirement — always with a reason.",
  },
  {
    id: "adm-01",
    name: "Synthetic Administrator (A-01)",
    role: "Administrator",
    note: "May inspect governance, exceptions, audit trail and version history. Cannot authorise evidence.",
  },
];

const ActingRoleContext = createContext(null);

export function useActingRole() {
  const value = useContext(ActingRoleContext);
  if (!value) throw new Error("useActingRole must be used inside ActingRoleProvider");
  return value;
}

export default function ActingRoleProvider({ children }) {
  const [identityId, setIdentityId] = useState(SYNTHETIC_IDENTITIES[1].id);

  useEffect(() => {
    try {
      const stored = window.localStorage.getItem(KEY);
      if (stored && SYNTHETIC_IDENTITIES.some((i) => i.id === stored)) setIdentityId(stored);
    } catch {
      /* storage unavailable — keep the default synthetic identity */
    }
  }, []);

  const value = useMemo(() => {
    const identity = SYNTHETIC_IDENTITIES.find((i) => i.id === identityId) ?? SYNTHETIC_IDENTITIES[0];
    return {
      identity,
      identities: SYNTHETIC_IDENTITIES,
      isReviewer: identity.role === "Reviewer",
      setIdentityId: (id) => {
        setIdentityId(id);
        try {
          window.localStorage.setItem(KEY, id);
        } catch {
          /* ignore */
        }
      },
    };
  }, [identityId]);

  return <ActingRoleContext.Provider value={value}>{children}</ActingRoleContext.Provider>;
}