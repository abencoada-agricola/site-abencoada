export function safeDownloadName(name) {
  return (
    String(name || "arquivo")
      .split(/[\\/]/)
      .pop()
      .replace(/[\u0000-\u001f\u007f<>:"|?*]/g, "_")
      .replace(/^\.+/, "_")
      .slice(0, 180) || "arquivo"
  );
}
export function formatFileSize(bytes) {
  const size = Number(bytes);
  if (!Number.isFinite(size) || size < 0) return "Tamanho não informado";
  if (size < 1024) return size + " B";
  if (size < 1024 * 1024)
    return (
      (size / 1024).toLocaleString("pt-BR", { maximumFractionDigits: 1 }) +
      " KB"
    );
  return (
    (size / (1024 * 1024)).toLocaleString("pt-BR", {
      maximumFractionDigits: 1,
    }) + " MB"
  );
}
export function categoryLabel(category) {
  return (
    { documento: "Documento", relatorio: "Relatório", analise: "Análise" }[
      category
    ] || "Arquivo"
  );
}
