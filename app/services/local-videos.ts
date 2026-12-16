export type LocalVideo = { id: string; file: File; createdAt: string };

function openDatabase(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open("antivirus-videos", 1);
    request.onupgradeneeded = () => request.result.createObjectStore("videos", { keyPath: "id" });
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
    request.onblocked = () => reject(new Error("Database blocked"));
  });
}

async function transaction<T>(mode: IDBTransactionMode, operation: (store: IDBObjectStore) => IDBRequest<T>): Promise<T> {
  const db = await openDatabase();
  return new Promise((resolve, reject) => {
    const tx = db.transaction("videos", mode);
    const request = operation(tx.objectStore("videos"));
    tx.oncomplete = () => { db.close(); resolve(request.result); };
    tx.onerror = () => { db.close(); reject(tx.error); };
    tx.onabort = () => { db.close(); reject(tx.error); };
  });
}

export const listLocalVideos = () => transaction<LocalVideo[]>("readonly", (store) => store.getAll());
export const saveLocalVideo = (video: LocalVideo) => transaction("readwrite", (store) => store.put(video));
export const deleteLocalVideo = (id: string) => transaction("readwrite", (store) => store.delete(id));