import { validConfig, type Config } from "./sleigh-config";

// 체험 브라우저의 동일 신청에 대해 읽기와 최초 추가를 한 트랜잭션에서 처리한다.
export function submission(key: string, draft?: Config) {
  return new Promise<Config | null>((resolve, reject) => {
    const open = indexedDB.open("noel-sleigh", 1);
    open.onupgradeneeded = () => open.result.createObjectStore("submissions");
    open.onerror = () => reject(open.error);
    open.onsuccess = () => {
      const db = open.result;
      const tx = db.transaction("submissions", draft ? "readwrite" : "readonly");
      db.close();
      const store = tx.objectStore("submissions");
      const read = store.get(key);
      let value: Config | null = null;
      read.onsuccess = () => {
        if (read.result !== undefined) {
          if (!validConfig(read.result)) {
            tx.abort();
            return;
          }
          value = read.result;
        } else if (draft) {
          if (!validConfig(draft)) {
            tx.abort();
            return;
          }
          store.add(draft, key);
          value = draft;
        }
      };
      tx.onabort = () => reject(tx.error);
      tx.oncomplete = () => resolve(value);
    };
  });
}

export function submissionKey(trip: string, entry: string) {
  return `sleigh-png-v1:${trip}:${entry}`;
}
