package common

import "testing"

func TestConsumeCodeWithKeySingleUse(t *testing.T) {
	RegisterVerificationCodeWithKey("user+tag@example.com", "tok123", PasswordResetPurpose)
	if ConsumeCodeWithKey("user+tag@example.com", "wrong", PasswordResetPurpose) {
		t.Fatal("wrong code consumed")
	}
	if !ConsumeCodeWithKey("user+tag@example.com", "tok123", PasswordResetPurpose) {
		t.Fatal("valid code rejected")
	}
	if ConsumeCodeWithKey("user+tag@example.com", "tok123", PasswordResetPurpose) {
		t.Fatal("replay accepted")
	}
}
