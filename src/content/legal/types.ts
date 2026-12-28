/**
 * Textos legais (Política de Privacidade e Termos de Uso), um arquivo por
 * idioma. O pt-BR é a versão de referência; as outras são traduções.
 *
 * Dentro dos parágrafos:
 * - {company} {cnpj} {address} {email} {dpo} {forum} {price} {photosPrice} {updated} {site}
 *   são trocados pelos dados de src/config/site.ts (legal/contact).
 * - [[trecho]] é opcional: some se algum {campo} dentro dele estiver vazio
 *   (ex.: '[[, CNPJ {cnpj}]]'). Parágrafo ou seção que fica vazio não aparece.
 *   Nada é inventado.
 * - [texto](#/rota) vira link; **texto** vira negrito.
 * - Parágrafo que começa com "- " vira item de lista.
 */
export type LegalSection = { id: string; title: string; body: string[] }
export type LegalDoc = { title: string; intro: string[]; sections: LegalSection[] }
export type LegalTexts = {
  /** aviso de tradução (vazio no pt-BR) */
  translationNote: string
  privacy: LegalDoc
  terms: LegalDoc
}
