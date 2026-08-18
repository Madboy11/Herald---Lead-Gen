import { runWizard } from './wizard';

const args = process.argv.slice(2);

async function main() {
  if (args[0] === 'setup') {
    await runWizard();
  } else {
    console.log("Usage: herald setup");
  }
}

main().catch(err => {
  console.error(err);
  process.exit(1);
});
