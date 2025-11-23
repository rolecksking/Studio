import Link from 'next/link';

const PlumbMasterIcon = (props: React.SVGProps<SVGSVGElement>) => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    viewBox="0 0 256 256"
    {...props}
  >
    <path fill="none" d="M0 0h256v256H0z" />
    <path
      d="M168 128.00006a40 40 0 1 1-40-40A39.99991 39.99991 0 0 1 168 128.00006Z"
      fill="none"
      stroke="currentColor"
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth="16"
    />
    <path
      d="M128 168.00006v64a48 48 0 0 1-96 0v-88"
      fill="none"
      stroke="currentColor"
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth="16"
    />
    <path
      d="M128 88.00006V32a24 24 0 0 1 48 0v8"
      fill="none"
      stroke="currentColor"
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth="16"
    />
  </svg>
);

export function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-svh w-full items-center justify-center bg-background p-4">
      <div className="w-full max-w-md space-y-6">
        <div className="flex flex-col items-center text-center">
            <Link href="/" className="flex items-center gap-2 mb-4">
                <PlumbMasterIcon className="w-10 h-10 text-primary" />
                 <h1 className="font-headline text-3xl font-semibold text-primary">
                    PlumbMaster Pro
                </h1>
            </Link>
        </div>
        {children}
      </div>
    </div>
  );
}
