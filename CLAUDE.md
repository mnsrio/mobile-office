# Mobil Office

Azərbaycan qanunvericiliyinə əsaslanan ofis alətləri: HR, maliyyə, satınalma.
Əvvəl veb app, sonra mobil tətbiq.

- Handoff sənədi: `docs/superpowers/specs/2026-12-13-mobil-office-handoff.md`.
  İşə başlamazdan əvvəl oxu. Orada açıq suallar var — kod yazmazdan əvvəl
  istifadəçi ilə həll et və dizaynı təsdiqlət.
- İstifadəçi ilə Azərbaycan dilində danış.
- Qaydalar: vergi dərəcələri, limitlər koda yazılmır — mənbəli, tarixli JSON
  məlumat fayllarındadır; rəqəmlər yalnız rəsmi mənbələrdən; hesablama
  məntiqi UI-dan ayrı, testli `core` paketindədir.
- Əlaqəli layihə: mnsrio/pdfile (stack və OCR).
