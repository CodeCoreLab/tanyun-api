import { IconBrandSafari } from '@tabler/icons';
import EarlyAccess from '../../components/EarlyAccess';

const POINTS = [
  'List your API’s collection straight from its public repo',
  'Search collections by API, company or topic',
  'They open it in 探云 API in one click and get your updates'
];

const ApiCatalogPage = () => (
  <EarlyAccess
    feature="catalog"
    icon={IconBrandSafari}
    title="探云 API 目录"
    subtitle="The public home for 探云 API 集合"
    points={POINTS}
    waitlistUrl="https://github.com/CodeCoreLab/tanyun-api/issues"
    learnMoreUrl="https://github.com/CodeCoreLab/tanyun-api#readme/catalog"
  />
);

export default ApiCatalogPage;
