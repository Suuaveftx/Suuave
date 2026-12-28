import { Roles } from '@/utils/enum';
import ProfileForBrand from '../_components/profile/profile-for-brand';

const Page = () => {
  return <ProfileForBrand role={Roles.brand} />;
};
export default Page;
