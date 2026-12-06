package main

import "testing"

func TestWantsVersion(t *testing.T) {
	cases := []struct {
		name string
		args []string
		want bool
	}{
		{"no arguments", nil, false},
		{"single dash", []string{"-version"}, true},
		{"double dash", []string{"--version"}, true},
		{"among other arguments", []string{"-v", "--version"}, true},
		{"another flag", []string{"-help"}, false},
		{"a longer flag", []string{"-versions"}, false},
		{"a value that looks like it", []string{"version"}, false},
	}
	for _, tc := range cases {
		t.Run(tc.name, func(t *testing.T) {
			if got := wantsVersion(tc.args); got != tc.want {
				t.Fatalf("wantsVersion(%q) = %v, want %v", tc.args, got, tc.want)
			}
		})
	}
}
