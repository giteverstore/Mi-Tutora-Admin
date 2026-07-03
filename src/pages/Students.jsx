import PageHeader from '../components/common/PageHeader';
import PlaceholderCard from '../components/common/PlaceholderCard';

function Students() {
  return (
    <>
      <PageHeader title="Students" breadcrumbs={[{ label: 'Students' }]} />
      <PlaceholderCard
        title="Student management coming soon"
        description="Manage student profiles, enrollment status, and learning progress."
      />
    </>
  );
}

export default Students;
