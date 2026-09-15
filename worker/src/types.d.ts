/**
 * wrangler.jsonc の `rules`（type: "Data"）で .ttf をバイナリとして取り込む。
 * 取り込んだ値は ArrayBuffer なので、その型を TypeScript に教える。
 */
declare module '*.ttf' {
  const data: ArrayBuffer;
  export default data;
}
