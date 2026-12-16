FROM node:22-alpine
WORKDIR /app
COPY package.json LICENSE ./
COPY bin/ ./bin/
COPY examples/ ./examples/
USER node
RUN node bin/wery-prompt-lint.mjs --self-test
ENTRYPOINT ["node", "/app/bin/wery-prompt-lint.mjs"]
CMD ["--help"]
