// Resolve existing extensionless internal TS imports in the Node test runner.
import {registerHooks} from 'node:module';
registerHooks({resolve(specifier,context,next){try{return next(specifier,context)}catch(err){if(err.code==='ERR_MODULE_NOT_FOUND'&&specifier.startsWith('.')&&!/\.[a-z]+$/i.test(specifier)){return next(specifier+'.ts',context)}throw err}}});
