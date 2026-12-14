/** @studio-id amd8wttcn94q5m93 */
import { useSearchParams } from '@module/prototypes';
import { RestoreFacadeApp } from './_components/RestoreFacadeApp';

export default function RestoreTheFacadeView() {
  const search = useSearchParams();
  return <RestoreFacadeApp initialFacadeId={search.get('facade')} />;
}
