import PageHeader from '../components/common/PageHeader';
import PlaceholderCard from '../components/common/PlaceholderCard';

function Payments() {
  return (
    <>
      <PageHeader title="Payments" breadcrumbs={[{ label: 'Payments' }]} />
      <PlaceholderCard
        title="Payments coming soon"
        description="Track payouts, transactions, refunds, and invoicing across the platform."
      />
    </>
  );
}

export default Payments;
