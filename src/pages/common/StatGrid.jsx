import { StatCard } from '../../components/ui/Basics'

export default function StatGrid({ items }) {
  return (
    <div className="mb-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
      {items.map(([label, value, icon]) => <StatCard key={label} label={label} value={value} icon={icon} />)}
    </div>
  )
}
