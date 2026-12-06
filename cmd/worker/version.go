package main

// wantsVersion reports whether the arguments ask for the build version. The
// binary takes no other arguments, so this does not parse flags: anything else
// is ignored, as it was before.
func wantsVersion(args []string) bool {
	for _, arg := range args {
		if arg == "-version" || arg == "--version" {
			return true
		}
	}
	return false
}
