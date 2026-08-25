interface CanonicalLinkProps {
  url: string;
}

export function CanonicalLink({ url }: CanonicalLinkProps) {
  return (
    <link
      rel="canonical"
      href={`https://awfca.ca${url}`}
    />
  );
}
