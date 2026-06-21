import { useState, useEffect } from "react";

export function useSession() {
  const [sessionId, setSessionId] = useState<string>("");

  useEffect(() => {
    let id = sessionStorage.getItem("lms_session_id");
    if (!id) {
      id = crypto.randomUUID();
      sessionStorage.setItem("lms_session_id", id);
    }
    setSessionId(id);
  }, []);

  return sessionId;
}
