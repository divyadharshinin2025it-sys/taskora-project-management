import { useEffect } from "react";
import { testConnection } from "./lib/testConnection";

function ConnectionTest() {
  useEffect(() => {
    testConnection();
  }, []);

  return null;
}

export default ConnectionTest;