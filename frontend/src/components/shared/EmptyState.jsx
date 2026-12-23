import { Inbox } from 'lucide-react'

export default function EmptyState({ message, Icon: IconProp }) {
  const Icon = IconProp || Inbox
  return (
    <div className="flex flex-col items-center justify-center py-12 text-center">
      <Icon
        size={48}
        strokeWidth={1}
        className="text-suave"
        aria-hidden
      />
      <p className="mt-3 text-[15px] text-suave">
        {message}
      </p>
    </div>
  )
}
