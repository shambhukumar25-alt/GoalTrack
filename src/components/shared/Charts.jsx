import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, Legend, CartesianGrid } from 'recharts'
import { Empty } from '../ui/States'

export default function ProgressChart({ title, data, bars = [['total', 'Total'], ['completed', 'Completed']] }) {
  const colors = ['#5b8def', '#e5b54b', '#34d399']
  return (
    <div className="card">
      <h3 className="mb-3 font-semibold">{title}</h3>
      {!data?.length ? <Empty message="No chart data available" /> : (
        <ResponsiveContainer width="100%" height={260}>
          <BarChart data={data} margin={{ left: -20 }}>
            <CartesianGrid stroke="#272e3d" vertical={false} />
            <XAxis dataKey="label" stroke="#8d97aa" fontSize={12} />
            <YAxis stroke="#8d97aa" fontSize={12} allowDecimals={false} />
            <Tooltip contentStyle={{ background: '#1b202b', border: '1px solid #272e3d' }} cursor={{ fill: '#ffffff0d' }} />
            <Legend />
            {bars.map(([key, name], i) => <Bar key={key} dataKey={key} name={name} fill={colors[i]} radius={[4, 4, 0, 0]} />)}
          </BarChart>
        </ResponsiveContainer>
      )}
    </div>
  )
}
