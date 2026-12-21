import { UadsProvider, useLink } from './provider';

function Example() {
  const Link = useLink();
  return (
    <Link to="#provider" className="underline underline-offset-4">
      A link drawn by the host&rsquo;s link component
    </Link>
  );
}

export const PlainAnchor = () => <Example />;
export const HostLink = () => (
  <UadsProvider link={({ to, ...props }) => <a href={to} data-host-link="" {...props} />}>
    <Example />
  </UadsProvider>
);
