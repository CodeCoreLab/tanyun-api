import { HTTP_URL } from 'utils/importers/import-sources';

export const describeImportText = (text) => {
  if (!HTTP_URL.test(text)) {
    return null;
  }
  if (/\.zip(\?.*)?$/i.test(text)) {
    return { isWarning: true, text: '探云 API 集合 (.zip) from a URL · not supported yet. Download it and drop it here.' };
  }
  if (/\.ya?ml(\?.*)?$/i.test(text)) {
    return { text: 'YAML from a URL · a 探云 API 集合 is unpacked, an OpenAPI spec is converted' };
  }
  if (/\.json(\?.*)?$/i.test(text)) {
    return { text: 'JSON from a URL · 探云 API detects Postman, Insomnia or OpenAPI' };
  }
  return { text: 'URL · 探云 API fetches it and detects the format' };
};
