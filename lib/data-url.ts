export function fileToDataUrl(file: File) {
  return new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(reader.error);
    reader.readAsDataURL(file);
  });
}

export async function imageField(value: string | File | null | undefined) {
  if (value instanceof File) return fileToDataUrl(value);
  if (typeof value === "string" && value.length > 0) return value;
  return null;
}
