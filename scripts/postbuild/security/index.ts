/**
 * Content for /.well-known/security.txt (RFC 9116). "Expires" is required and
 * must be under a year away, so it is set from the build date.
 */
export function securityTxt(): string {
	const expires = new Date();
	expires.setUTCFullYear(expires.getUTCFullYear() + 1);
	expires.setUTCDate(expires.getUTCDate() - 1);
	return [
		"Contact: mailto:longlanepasture@gmail.com",
		`Expires: ${expires.toISOString().split(".")[0]}Z`,
		"Preferred-Languages: en",
		"Canonical: https://longlanepasture.org/.well-known/security.txt",
		"",
	].join("\n");
}
