import PageHeader from '../components/common/PageHeader';
import PlaceholderCard from '../components/common/PlaceholderCard';

function Settings() {
  return (
    <>
      <PageHeader title="Settings" breadcrumbs={[{ label: 'Settings' }]} />
      <PlaceholderCard
        title="Settings coming soon"
        description="Manage admin users, roles, permissions, and platform-wide configuration."
      />
    </>
  );
}

export default Settings;
