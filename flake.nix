{
  description = "h22roscoe.github.io";

  inputs.nixpkgs.url = "github:NixOS/nixpkgs/nixos-unstable";

  outputs = { nixpkgs, ... }:
    let
      systems = [ "aarch64-darwin" "x86_64-darwin" "x86_64-linux" "aarch64-linux" ];
      forAll = f: nixpkgs.lib.genAttrs systems (s: f nixpkgs.legacyPackages.${s});

      texFor = pkgs: pkgs.texliveBasic.withPackages (ps: with ps; [
        preprint # fullpage
        titlesec
        marvosym
        enumitem
        hyperref
        fancyhdr
        babel-english
        tools # tabularx, multicol, verbatim
        fontawesome5
        xcolor
        graphics # color
        cmap
        cm-super # Type 1 fonts (Overleaf parity)
      ]);
    in {
      packages = forAll (pkgs: {
        # Public CV: PDF + one SVG per page. Only cv.tex is in the source, so
        # the gitignored private.tex (phone number) can never leak in.
        cv = pkgs.stdenvNoCC.mkDerivation {
          name = "cv";
          src = pkgs.lib.fileset.toSource {
            root = ./cv;
            fileset = ./cv/cv.tex;
          };
          nativeBuildInputs = [ (texFor pkgs) pkgs.poppler-utils ];
          buildPhase = ''
            export HOME=$TMPDIR
            pdflatex -interaction=nonstopmode -halt-on-error cv.tex
          '';
          installPhase = ''
            mkdir -p $out
            cp cv.pdf $out/harry-roscoe-cv.pdf
            pages=$(pdfinfo cv.pdf | awk '/^Pages:/ {print $2}')
            for i in $(seq 1 "$pages"); do
              pdftocairo -svg -f "$i" -l "$i" cv.pdf "$out/page-$i.svg"
            done
          '';
        };
      });

      devShells = forAll (pkgs: {
        default = pkgs.mkShell {
          packages = [ pkgs.nodejs_22 (texFor pkgs) pkgs.poppler-utils ];
        };
      });
    };
}
