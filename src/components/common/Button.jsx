export default function Button({ variant = 'primary', as: Tag = 'button', className = '', ...props }) {
  return <Tag className={`btn ${variant} ${className}`} {...props} />;
}
