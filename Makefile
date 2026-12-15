.PHONY: build test demo grafico serve assets check clean

build:
	./bin/ara546 --version

test:
	node --test tests/*.test.ts

demo:
	./bin/ara546 demo

grafico:
	./bin/ara546 grafico > assets/grafico.svg

serve:
	./bin/ara546 serve

assets:
	python3 tools/make_assets.py

check: test
	./bin/ara546 grafico > /tmp/ara546-grafico-check.svg
	diff assets/grafico.svg /tmp/ara546-grafico-check.svg
	./bin/ara546 demo > /dev/null

clean:
	rm -rf node_modules dist
