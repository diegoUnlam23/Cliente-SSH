export const Button = ({
  children,
  onClick,
  className = ''
}: {
  children: React.ReactNode
  onClick: () => void
  className?: string
}): React.JSX.Element => {
  return (
    <button onClick={onClick} className={` text-white rounded-full ${className}`}>
      {children}
    </button>
  )
}
