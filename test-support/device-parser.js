const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

module.exports = function parseImages(filenames) {
  const listing = filenames.map(name => `<a href="${name}">${name}</a>`).join('\n');
  const diagnostics = [];
  const context = vm.createContext({
    window: {},
    console: { log: (...args) => diagnostics.push(args.join(' ')) },
    XMLHttpRequest: class {
      open() {}
      send() {
        this.readyState = 4;
        this.status = 200;
        this.responseText = listing;
        this.onreadystatechange();
      }
    },
  });
  const root = path.join(__dirname, '..');
  vm.runInContext(fs.readFileSync(path.join(root, 'devices.js'), 'utf8'), context);
  vm.runInContext(`
    var config = {
      vendormodels: vendormodels,
      community_prefix: 'gluon-ffmuc-',
      version_regex: '-(v[0-9.]+((-next|-main|-parker)[0-9]*)?)-',
      listMissingImages: true,
      directories: {'/sysupgrade/': 'experimental'},
    };
  `, context);

  const source = fs.readFileSync(path.join(root, 'app.js'), 'utf8').replace(
    '  return app;\n}();',
    '  app.audit = function() { vendormodels_reverse = buildVendorModelsReverse(); loadDirectories(function() {}); setFilteredImages(); return availableImages; };\n  app.search = searchModel;\n  return app;\n}();'
  );
  vm.runInContext(source, context);
  return { images: context.firmwarewizard.audit(), diagnostics, search: context.firmwarewizard.search };
};
