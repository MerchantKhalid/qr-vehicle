export default function LegalFooter({ pt }: { pt: boolean }) {
  // The bottom padding keeps the links above the phone tab bar.
  return (
    <footer className="flex justify-center gap-4 px-4 pt-2 pb-24 sm:pb-6 text-sm">
      <a href="/privacy">{pt ? "Privacidade" : "Privacy policy"}</a>
      <a href="/terms">{pt ? "Termos" : "Terms of use"}</a>
    </footer>
  );
}
