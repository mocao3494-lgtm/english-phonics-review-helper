(() => {
/*
 * Local MDict browser reader, bundled from @goworks/mdict 0.0.1 (ISC).
 * Runs only against a file the user explicitly selects; dictionary data is not uploaded.
 */
var __create = Object.create;
  var __defProp = Object.defineProperty;
  var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
  var __getOwnPropNames = Object.getOwnPropertyNames;
  var __getProtoOf = Object.getPrototypeOf;
  var __hasOwnProp = Object.prototype.hasOwnProperty;
  var __commonJS = (cb, mod) => function __require() {
    try {
      return mod || (0, cb[__getOwnPropNames(cb)[0]])((mod = { exports: {} }).exports, mod), mod.exports;
    } catch (e) {
      throw mod = 0, e;
    }
  };
  var __copyProps = (to, from, except, desc) => {
    if (from && typeof from === "object" || typeof from === "function") {
      for (let key of __getOwnPropNames(from))
        if (!__hasOwnProp.call(to, key) && key !== except)
          __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
    }
    return to;
  };
  var __toESM = (mod, isNodeMode, target) => (target = mod != null ? __create(__getProtoOf(mod)) : {}, __copyProps(
    // If the importer is in node compatibility mode or this is not an ESM
    // file that has been converted to a CommonJS file using a Babel-
    // compatible transform (i.e. "__esModule" has not been set), then set
    // "default" to the CommonJS "module.exports" for node compatibility.
    isNodeMode || !mod || !mod.__esModule ? __defProp(target, "default", { value: mod, enumerable: true }) : target,
    mod
  ));

  // ../../../../../../Temp/phonics-mdict-inspect/goworks/bundle/node_modules/bluebird/js/browser/bluebird.js
  var require_bluebird = __commonJS({
    "../../../../../../Temp/phonics-mdict-inspect/goworks/bundle/node_modules/bluebird/js/browser/bluebird.js"(exports, module) {
      !(function(e) {
        if ("object" == typeof exports && "undefined" != typeof module) module.exports = e();
        else if ("function" == typeof define && define.amd) define([], e);
        else {
          var f;
          "undefined" != typeof window ? f = window : "undefined" != typeof global ? f = global : "undefined" != typeof self && (f = self), f.Promise = e();
        }
      })(function() {
        var define, module, exports;
        return (function e(t, n, r) {
          function s(o2, u) {
            if (!n[o2]) {
              if (!t[o2]) {
                var a = typeof _dereq_ == "function" && _dereq_;
                if (!u && a) return a(o2, true);
                if (i) return i(o2, true);
                var f = new Error("Cannot find module '" + o2 + "'");
                throw f.code = "MODULE_NOT_FOUND", f;
              }
              var l = n[o2] = { exports: {} };
              t[o2][0].call(l.exports, function(e2) {
                var n2 = t[o2][1][e2];
                return s(n2 ? n2 : e2);
              }, l, l.exports, e, t, n, r);
            }
            return n[o2].exports;
          }
          var i = typeof _dereq_ == "function" && _dereq_;
          for (var o = 0; o < r.length; o++) s(r[o]);
          return s;
        })({ 1: [function(_dereq_2, module2, exports2) {
          "use strict";
          module2.exports = function(Promise3) {
            var SomePromiseArray = Promise3._SomePromiseArray;
            function any(promises) {
              var ret2 = new SomePromiseArray(promises);
              var promise = ret2.promise();
              ret2.setHowMany(1);
              ret2.setUnwrap();
              ret2.init();
              return promise;
            }
            Promise3.any = function(promises) {
              return any(promises);
            };
            Promise3.prototype.any = function() {
              return any(this);
            };
          };
        }, {}], 2: [function(_dereq_2, module2, exports2) {
          "use strict";
          var firstLineError;
          try {
            throw new Error();
          } catch (e) {
            firstLineError = e;
          }
          var schedule = _dereq_2("./schedule");
          var Queue = _dereq_2("./queue");
          function Async() {
            this._customScheduler = false;
            this._isTickUsed = false;
            this._lateQueue = new Queue(16);
            this._normalQueue = new Queue(16);
            this._haveDrainedQueues = false;
            var self2 = this;
            this.drainQueues = function() {
              self2._drainQueues();
            };
            this._schedule = schedule;
          }
          Async.prototype.setScheduler = function(fn) {
            var prev = this._schedule;
            this._schedule = fn;
            this._customScheduler = true;
            return prev;
          };
          Async.prototype.hasCustomScheduler = function() {
            return this._customScheduler;
          };
          Async.prototype.haveItemsQueued = function() {
            return this._isTickUsed || this._haveDrainedQueues;
          };
          Async.prototype.fatalError = function(e, isNode2) {
            if (isNode2) {
              process.stderr.write("Fatal " + (e instanceof Error ? e.stack : e) + "\n");
              process.exit(2);
            } else {
              this.throwLater(e);
            }
          };
          Async.prototype.throwLater = function(fn, arg) {
            if (arguments.length === 1) {
              arg = fn;
              fn = function() {
                throw arg;
              };
            }
            if (typeof setTimeout !== "undefined") {
              setTimeout(function() {
                fn(arg);
              }, 0);
            } else try {
              this._schedule(function() {
                fn(arg);
              });
            } catch (e) {
              throw new Error("No async scheduler available\n\n    See http://goo.gl/MqrFmX\n");
            }
          };
          function AsyncInvokeLater(fn, receiver2, arg) {
            this._lateQueue.push(fn, receiver2, arg);
            this._queueTick();
          }
          function AsyncInvoke(fn, receiver2, arg) {
            this._normalQueue.push(fn, receiver2, arg);
            this._queueTick();
          }
          function AsyncSettlePromises(promise) {
            this._normalQueue._pushOne(promise);
            this._queueTick();
          }
          Async.prototype.invokeLater = AsyncInvokeLater;
          Async.prototype.invoke = AsyncInvoke;
          Async.prototype.settlePromises = AsyncSettlePromises;
          function _drainQueue(queue) {
            while (queue.length() > 0) {
              _drainQueueStep(queue);
            }
          }
          function _drainQueueStep(queue) {
            var fn = queue.shift();
            if (typeof fn !== "function") {
              fn._settlePromises();
            } else {
              var receiver2 = queue.shift();
              var arg = queue.shift();
              fn.call(receiver2, arg);
            }
          }
          Async.prototype._drainQueues = function() {
            _drainQueue(this._normalQueue);
            this._reset();
            this._haveDrainedQueues = true;
            _drainQueue(this._lateQueue);
          };
          Async.prototype._queueTick = function() {
            if (!this._isTickUsed) {
              this._isTickUsed = true;
              this._schedule(this.drainQueues);
            }
          };
          Async.prototype._reset = function() {
            this._isTickUsed = false;
          };
          module2.exports = Async;
          module2.exports.firstLineError = firstLineError;
        }, { "./queue": 26, "./schedule": 29 }], 3: [function(_dereq_2, module2, exports2) {
          "use strict";
          module2.exports = function(Promise3, INTERNAL, tryConvertToPromise, debug) {
            var calledBind = false;
            var rejectThis = function(_, e) {
              this._reject(e);
            };
            var targetRejected = function(e, context) {
              context.promiseRejectionQueued = true;
              context.bindingPromise._then(rejectThis, rejectThis, null, this, e);
            };
            var bindingResolved = function(thisArg, context) {
              if ((this._bitField & 50397184) === 0) {
                this._resolveCallback(context.target);
              }
            };
            var bindingRejected = function(e, context) {
              if (!context.promiseRejectionQueued) this._reject(e);
            };
            Promise3.prototype.bind = function(thisArg) {
              if (!calledBind) {
                calledBind = true;
                Promise3.prototype._propagateFrom = debug.propagateFromFunction();
                Promise3.prototype._boundValue = debug.boundValueFunction();
              }
              var maybePromise = tryConvertToPromise(thisArg);
              var ret2 = new Promise3(INTERNAL);
              ret2._propagateFrom(this, 1);
              var target = this._target();
              ret2._setBoundTo(maybePromise);
              if (maybePromise instanceof Promise3) {
                var context = {
                  promiseRejectionQueued: false,
                  promise: ret2,
                  target,
                  bindingPromise: maybePromise
                };
                target._then(INTERNAL, targetRejected, void 0, ret2, context);
                maybePromise._then(
                  bindingResolved,
                  bindingRejected,
                  void 0,
                  ret2,
                  context
                );
                ret2._setOnCancel(maybePromise);
              } else {
                ret2._resolveCallback(target);
              }
              return ret2;
            };
            Promise3.prototype._setBoundTo = function(obj2) {
              if (obj2 !== void 0) {
                this._bitField = this._bitField | 2097152;
                this._boundTo = obj2;
              } else {
                this._bitField = this._bitField & ~2097152;
              }
            };
            Promise3.prototype._isBound = function() {
              return (this._bitField & 2097152) === 2097152;
            };
            Promise3.bind = function(thisArg, value) {
              return Promise3.resolve(value).bind(thisArg);
            };
          };
        }, {}], 4: [function(_dereq_2, module2, exports2) {
          "use strict";
          var old;
          if (typeof Promise !== "undefined") old = Promise;
          function noConflict() {
            try {
              if (Promise === bluebird) Promise = old;
            } catch (e) {
            }
            return bluebird;
          }
          var bluebird = _dereq_2("./promise")();
          bluebird.noConflict = noConflict;
          module2.exports = bluebird;
        }, { "./promise": 22 }], 5: [function(_dereq_2, module2, exports2) {
          "use strict";
          var cr = Object.create;
          if (cr) {
            var callerCache = cr(null);
            var getterCache = cr(null);
            callerCache[" size"] = getterCache[" size"] = 0;
          }
          module2.exports = function(Promise3) {
            var util = _dereq_2("./util");
            var canEvaluate2 = util.canEvaluate;
            var isIdentifier2 = util.isIdentifier;
            var getMethodCaller;
            var getGetter;
            if (false) {
              var makeMethodCaller = function(methodName) {
                return new Function("ensureMethod", "                                    \n        return function(obj) {                                               \n            'use strict'                                                     \n            var len = this.length;                                           \n            ensureMethod(obj, 'methodName');                                 \n            switch(len) {                                                    \n                case 1: return obj.methodName(this[0]);                      \n                case 2: return obj.methodName(this[0], this[1]);             \n                case 3: return obj.methodName(this[0], this[1], this[2]);    \n                case 0: return obj.methodName();                             \n                default:                                                     \n                    return obj.methodName.apply(obj, this);                  \n            }                                                                \n        };                                                                   \n        ".replace(/methodName/g, methodName))(ensureMethod);
              };
              var makeGetter = function(propertyName) {
                return new Function("obj", "                                             \n        'use strict';                                                        \n        return obj.propertyName;                                             \n        ".replace("propertyName", propertyName));
              };
              var getCompiled = function(name, compiler, cache) {
                var ret2 = cache[name];
                if (typeof ret2 !== "function") {
                  if (!isIdentifier2(name)) {
                    return null;
                  }
                  ret2 = compiler(name);
                  cache[name] = ret2;
                  cache[" size"]++;
                  if (cache[" size"] > 512) {
                    var keys = Object.keys(cache);
                    for (var i = 0; i < 256; ++i) delete cache[keys[i]];
                    cache[" size"] = keys.length - 256;
                  }
                }
                return ret2;
              };
              getMethodCaller = function(name) {
                return getCompiled(name, makeMethodCaller, callerCache);
              };
              getGetter = function(name) {
                return getCompiled(name, makeGetter, getterCache);
              };
            }
            function ensureMethod(obj2, methodName) {
              var fn;
              if (obj2 != null) fn = obj2[methodName];
              if (typeof fn !== "function") {
                var message = "Object " + util.classString(obj2) + " has no method '" + util.toString(methodName) + "'";
                throw new Promise3.TypeError(message);
              }
              return fn;
            }
            function caller(obj2) {
              var methodName = this.pop();
              var fn = ensureMethod(obj2, methodName);
              return fn.apply(obj2, this);
            }
            Promise3.prototype.call = function(methodName) {
              var args = [].slice.call(arguments, 1);
              ;
              if (false) {
                if (canEvaluate2) {
                  var maybeCaller = getMethodCaller(methodName);
                  if (maybeCaller !== null) {
                    return this._then(
                      maybeCaller,
                      void 0,
                      void 0,
                      args,
                      void 0
                    );
                  }
                }
              }
              args.push(methodName);
              return this._then(caller, void 0, void 0, args, void 0);
            };
            function namedGetter(obj2) {
              return obj2[this];
            }
            function indexedGetter(obj2) {
              var index = +this;
              if (index < 0) index = Math.max(0, index + obj2.length);
              return obj2[index];
            }
            Promise3.prototype.get = function(propertyName) {
              var isIndex = typeof propertyName === "number";
              var getter;
              if (!isIndex) {
                if (canEvaluate2) {
                  var maybeGetter = getGetter(propertyName);
                  getter = maybeGetter !== null ? maybeGetter : namedGetter;
                } else {
                  getter = namedGetter;
                }
              } else {
                getter = indexedGetter;
              }
              return this._then(getter, void 0, void 0, propertyName, void 0);
            };
          };
        }, { "./util": 36 }], 6: [function(_dereq_2, module2, exports2) {
          "use strict";
          module2.exports = function(Promise3, PromiseArray, apiRejection, debug) {
            var util = _dereq_2("./util");
            var tryCatch2 = util.tryCatch;
            var errorObj2 = util.errorObj;
            var async = Promise3._async;
            Promise3.prototype["break"] = Promise3.prototype.cancel = function() {
              if (!debug.cancellation()) return this._warn("cancellation is disabled");
              var promise = this;
              var child = promise;
              while (promise._isCancellable()) {
                if (!promise._cancelBy(child)) {
                  if (child._isFollowing()) {
                    child._followee().cancel();
                  } else {
                    child._cancelBranched();
                  }
                  break;
                }
                var parent = promise._cancellationParent;
                if (parent == null || !parent._isCancellable()) {
                  if (promise._isFollowing()) {
                    promise._followee().cancel();
                  } else {
                    promise._cancelBranched();
                  }
                  break;
                } else {
                  if (promise._isFollowing()) promise._followee().cancel();
                  promise._setWillBeCancelled();
                  child = promise;
                  promise = parent;
                }
              }
            };
            Promise3.prototype._branchHasCancelled = function() {
              this._branchesRemainingToCancel--;
            };
            Promise3.prototype._enoughBranchesHaveCancelled = function() {
              return this._branchesRemainingToCancel === void 0 || this._branchesRemainingToCancel <= 0;
            };
            Promise3.prototype._cancelBy = function(canceller) {
              if (canceller === this) {
                this._branchesRemainingToCancel = 0;
                this._invokeOnCancel();
                return true;
              } else {
                this._branchHasCancelled();
                if (this._enoughBranchesHaveCancelled()) {
                  this._invokeOnCancel();
                  return true;
                }
              }
              return false;
            };
            Promise3.prototype._cancelBranched = function() {
              if (this._enoughBranchesHaveCancelled()) {
                this._cancel();
              }
            };
            Promise3.prototype._cancel = function() {
              if (!this._isCancellable()) return;
              this._setCancelled();
              async.invoke(this._cancelPromises, this, void 0);
            };
            Promise3.prototype._cancelPromises = function() {
              if (this._length() > 0) this._settlePromises();
            };
            Promise3.prototype._unsetOnCancel = function() {
              this._onCancelField = void 0;
            };
            Promise3.prototype._isCancellable = function() {
              return this.isPending() && !this._isCancelled();
            };
            Promise3.prototype.isCancellable = function() {
              return this.isPending() && !this.isCancelled();
            };
            Promise3.prototype._doInvokeOnCancel = function(onCancelCallback, internalOnly) {
              if (util.isArray(onCancelCallback)) {
                for (var i = 0; i < onCancelCallback.length; ++i) {
                  this._doInvokeOnCancel(onCancelCallback[i], internalOnly);
                }
              } else if (onCancelCallback !== void 0) {
                if (typeof onCancelCallback === "function") {
                  if (!internalOnly) {
                    var e = tryCatch2(onCancelCallback).call(this._boundValue());
                    if (e === errorObj2) {
                      this._attachExtraTrace(e.e);
                      async.throwLater(e.e);
                    }
                  }
                } else {
                  onCancelCallback._resultCancelled(this);
                }
              }
            };
            Promise3.prototype._invokeOnCancel = function() {
              var onCancelCallback = this._onCancel();
              this._unsetOnCancel();
              async.invoke(this._doInvokeOnCancel, this, onCancelCallback);
            };
            Promise3.prototype._invokeInternalOnCancel = function() {
              if (this._isCancellable()) {
                this._doInvokeOnCancel(this._onCancel(), true);
                this._unsetOnCancel();
              }
            };
            Promise3.prototype._resultCancelled = function() {
              this.cancel();
            };
          };
        }, { "./util": 36 }], 7: [function(_dereq_2, module2, exports2) {
          "use strict";
          module2.exports = function(NEXT_FILTER) {
            var util = _dereq_2("./util");
            var getKeys = _dereq_2("./es5").keys;
            var tryCatch2 = util.tryCatch;
            var errorObj2 = util.errorObj;
            function catchFilter(instances, cb, promise) {
              return function(e) {
                var boundTo = promise._boundValue();
                predicateLoop: for (var i = 0; i < instances.length; ++i) {
                  var item = instances[i];
                  if (item === Error || item != null && item.prototype instanceof Error) {
                    if (e instanceof item) {
                      return tryCatch2(cb).call(boundTo, e);
                    }
                  } else if (typeof item === "function") {
                    var matchesPredicate = tryCatch2(item).call(boundTo, e);
                    if (matchesPredicate === errorObj2) {
                      return matchesPredicate;
                    } else if (matchesPredicate) {
                      return tryCatch2(cb).call(boundTo, e);
                    }
                  } else if (util.isObject(e)) {
                    var keys = getKeys(item);
                    for (var j = 0; j < keys.length; ++j) {
                      var key = keys[j];
                      if (item[key] != e[key]) {
                        continue predicateLoop;
                      }
                    }
                    return tryCatch2(cb).call(boundTo, e);
                  }
                }
                return NEXT_FILTER;
              };
            }
            return catchFilter;
          };
        }, { "./es5": 13, "./util": 36 }], 8: [function(_dereq_2, module2, exports2) {
          "use strict";
          module2.exports = function(Promise3) {
            var longStackTraces = false;
            var contextStack = [];
            Promise3.prototype._promiseCreated = function() {
            };
            Promise3.prototype._pushContext = function() {
            };
            Promise3.prototype._popContext = function() {
              return null;
            };
            Promise3._peekContext = Promise3.prototype._peekContext = function() {
            };
            function Context() {
              this._trace = new Context.CapturedTrace(peekContext());
            }
            Context.prototype._pushContext = function() {
              if (this._trace !== void 0) {
                this._trace._promiseCreated = null;
                contextStack.push(this._trace);
              }
            };
            Context.prototype._popContext = function() {
              if (this._trace !== void 0) {
                var trace = contextStack.pop();
                var ret2 = trace._promiseCreated;
                trace._promiseCreated = null;
                return ret2;
              }
              return null;
            };
            function createContext() {
              if (longStackTraces) return new Context();
            }
            function peekContext() {
              var lastIndex = contextStack.length - 1;
              if (lastIndex >= 0) {
                return contextStack[lastIndex];
              }
              return void 0;
            }
            Context.CapturedTrace = null;
            Context.create = createContext;
            Context.deactivateLongStackTraces = function() {
            };
            Context.activateLongStackTraces = function() {
              var Promise_pushContext = Promise3.prototype._pushContext;
              var Promise_popContext = Promise3.prototype._popContext;
              var Promise_PeekContext = Promise3._peekContext;
              var Promise_peekContext = Promise3.prototype._peekContext;
              var Promise_promiseCreated = Promise3.prototype._promiseCreated;
              Context.deactivateLongStackTraces = function() {
                Promise3.prototype._pushContext = Promise_pushContext;
                Promise3.prototype._popContext = Promise_popContext;
                Promise3._peekContext = Promise_PeekContext;
                Promise3.prototype._peekContext = Promise_peekContext;
                Promise3.prototype._promiseCreated = Promise_promiseCreated;
                longStackTraces = false;
              };
              longStackTraces = true;
              Promise3.prototype._pushContext = Context.prototype._pushContext;
              Promise3.prototype._popContext = Context.prototype._popContext;
              Promise3._peekContext = Promise3.prototype._peekContext = peekContext;
              Promise3.prototype._promiseCreated = function() {
                var ctx = this._peekContext();
                if (ctx && ctx._promiseCreated == null) ctx._promiseCreated = this;
              };
            };
            return Context;
          };
        }, {}], 9: [function(_dereq_2, module2, exports2) {
          "use strict";
          module2.exports = function(Promise3, Context, enableAsyncHooks, disableAsyncHooks) {
            var async = Promise3._async;
            var Warning = _dereq_2("./errors").Warning;
            var util = _dereq_2("./util");
            var es52 = _dereq_2("./es5");
            var canAttachTrace2 = util.canAttachTrace;
            var unhandledRejectionHandled;
            var possiblyUnhandledRejection;
            var bluebirdFramePattern = /[\\\/]bluebird[\\\/]js[\\\/](release|debug|instrumented)/;
            var nodeFramePattern = /\((?:timers\.js):\d+:\d+\)/;
            var parseLinePattern = /[\/<\(](.+?):(\d+):(\d+)\)?\s*$/;
            var stackFramePattern = null;
            var formatStack = null;
            var indentStackFrames = false;
            var printWarning;
            var debugging = !!(util.env("BLUEBIRD_DEBUG") != 0 && true);
            var warnings = !!(util.env("BLUEBIRD_WARNINGS") != 0 && (debugging || util.env("BLUEBIRD_WARNINGS")));
            var longStackTraces = !!(util.env("BLUEBIRD_LONG_STACK_TRACES") != 0 && (debugging || util.env("BLUEBIRD_LONG_STACK_TRACES")));
            var wForgottenReturn = util.env("BLUEBIRD_W_FORGOTTEN_RETURN") != 0 && (warnings || !!util.env("BLUEBIRD_W_FORGOTTEN_RETURN"));
            var deferUnhandledRejectionCheck;
            (function() {
              var promises = [];
              function unhandledRejectionCheck() {
                for (var i = 0; i < promises.length; ++i) {
                  promises[i]._notifyUnhandledRejection();
                }
                unhandledRejectionClear();
              }
              function unhandledRejectionClear() {
                promises.length = 0;
              }
              deferUnhandledRejectionCheck = function(promise) {
                promises.push(promise);
                setTimeout(unhandledRejectionCheck, 1);
              };
              es52.defineProperty(Promise3, "_unhandledRejectionCheck", {
                value: unhandledRejectionCheck
              });
              es52.defineProperty(Promise3, "_unhandledRejectionClear", {
                value: unhandledRejectionClear
              });
            })();
            Promise3.prototype.suppressUnhandledRejections = function() {
              var target = this._target();
              target._bitField = target._bitField & ~1048576 | 524288;
            };
            Promise3.prototype._ensurePossibleRejectionHandled = function() {
              if ((this._bitField & 524288) !== 0) return;
              this._setRejectionIsUnhandled();
              deferUnhandledRejectionCheck(this);
            };
            Promise3.prototype._notifyUnhandledRejectionIsHandled = function() {
              fireRejectionEvent(
                "rejectionHandled",
                unhandledRejectionHandled,
                void 0,
                this
              );
            };
            Promise3.prototype._setReturnedNonUndefined = function() {
              this._bitField = this._bitField | 268435456;
            };
            Promise3.prototype._returnedNonUndefined = function() {
              return (this._bitField & 268435456) !== 0;
            };
            Promise3.prototype._notifyUnhandledRejection = function() {
              if (this._isRejectionUnhandled()) {
                var reason = this._settledValue();
                this._setUnhandledRejectionIsNotified();
                fireRejectionEvent(
                  "unhandledRejection",
                  possiblyUnhandledRejection,
                  reason,
                  this
                );
              }
            };
            Promise3.prototype._setUnhandledRejectionIsNotified = function() {
              this._bitField = this._bitField | 262144;
            };
            Promise3.prototype._unsetUnhandledRejectionIsNotified = function() {
              this._bitField = this._bitField & ~262144;
            };
            Promise3.prototype._isUnhandledRejectionNotified = function() {
              return (this._bitField & 262144) > 0;
            };
            Promise3.prototype._setRejectionIsUnhandled = function() {
              this._bitField = this._bitField | 1048576;
            };
            Promise3.prototype._unsetRejectionIsUnhandled = function() {
              this._bitField = this._bitField & ~1048576;
              if (this._isUnhandledRejectionNotified()) {
                this._unsetUnhandledRejectionIsNotified();
                this._notifyUnhandledRejectionIsHandled();
              }
            };
            Promise3.prototype._isRejectionUnhandled = function() {
              return (this._bitField & 1048576) > 0;
            };
            Promise3.prototype._warn = function(message, shouldUseOwnTrace, promise) {
              return warn(message, shouldUseOwnTrace, promise || this);
            };
            Promise3.onPossiblyUnhandledRejection = function(fn) {
              var context = Promise3._getContext();
              possiblyUnhandledRejection = util.contextBind(context, fn);
            };
            Promise3.onUnhandledRejectionHandled = function(fn) {
              var context = Promise3._getContext();
              unhandledRejectionHandled = util.contextBind(context, fn);
            };
            var disableLongStackTraces = function() {
            };
            Promise3.longStackTraces = function() {
              if (async.haveItemsQueued() && !config.longStackTraces) {
                throw new Error("cannot enable long stack traces after promises have been created\n\n    See http://goo.gl/MqrFmX\n");
              }
              if (!config.longStackTraces && longStackTracesIsSupported()) {
                var Promise_captureStackTrace = Promise3.prototype._captureStackTrace;
                var Promise_attachExtraTrace = Promise3.prototype._attachExtraTrace;
                var Promise_dereferenceTrace = Promise3.prototype._dereferenceTrace;
                config.longStackTraces = true;
                disableLongStackTraces = function() {
                  if (async.haveItemsQueued() && !config.longStackTraces) {
                    throw new Error("cannot enable long stack traces after promises have been created\n\n    See http://goo.gl/MqrFmX\n");
                  }
                  Promise3.prototype._captureStackTrace = Promise_captureStackTrace;
                  Promise3.prototype._attachExtraTrace = Promise_attachExtraTrace;
                  Promise3.prototype._dereferenceTrace = Promise_dereferenceTrace;
                  Context.deactivateLongStackTraces();
                  config.longStackTraces = false;
                };
                Promise3.prototype._captureStackTrace = longStackTracesCaptureStackTrace;
                Promise3.prototype._attachExtraTrace = longStackTracesAttachExtraTrace;
                Promise3.prototype._dereferenceTrace = longStackTracesDereferenceTrace;
                Context.activateLongStackTraces();
              }
            };
            Promise3.hasLongStackTraces = function() {
              return config.longStackTraces && longStackTracesIsSupported();
            };
            var legacyHandlers = {
              unhandledrejection: {
                before: function() {
                  var ret2 = util.global.onunhandledrejection;
                  util.global.onunhandledrejection = null;
                  return ret2;
                },
                after: function(fn) {
                  util.global.onunhandledrejection = fn;
                }
              },
              rejectionhandled: {
                before: function() {
                  var ret2 = util.global.onrejectionhandled;
                  util.global.onrejectionhandled = null;
                  return ret2;
                },
                after: function(fn) {
                  util.global.onrejectionhandled = fn;
                }
              }
            };
            var fireDomEvent = (function() {
              var dispatch = function(legacy, e) {
                if (legacy) {
                  var fn;
                  try {
                    fn = legacy.before();
                    return !util.global.dispatchEvent(e);
                  } finally {
                    legacy.after(fn);
                  }
                } else {
                  return !util.global.dispatchEvent(e);
                }
              };
              try {
                if (typeof CustomEvent === "function") {
                  var event = new CustomEvent("CustomEvent");
                  util.global.dispatchEvent(event);
                  return function(name, event2) {
                    name = name.toLowerCase();
                    var eventData = {
                      detail: event2,
                      cancelable: true
                    };
                    var domEvent = new CustomEvent(name, eventData);
                    es52.defineProperty(
                      domEvent,
                      "promise",
                      { value: event2.promise }
                    );
                    es52.defineProperty(
                      domEvent,
                      "reason",
                      { value: event2.reason }
                    );
                    return dispatch(legacyHandlers[name], domEvent);
                  };
                } else if (typeof Event === "function") {
                  var event = new Event("CustomEvent");
                  util.global.dispatchEvent(event);
                  return function(name, event2) {
                    name = name.toLowerCase();
                    var domEvent = new Event(name, {
                      cancelable: true
                    });
                    domEvent.detail = event2;
                    es52.defineProperty(domEvent, "promise", { value: event2.promise });
                    es52.defineProperty(domEvent, "reason", { value: event2.reason });
                    return dispatch(legacyHandlers[name], domEvent);
                  };
                } else {
                  var event = document.createEvent("CustomEvent");
                  event.initCustomEvent("testingtheevent", false, true, {});
                  util.global.dispatchEvent(event);
                  return function(name, event2) {
                    name = name.toLowerCase();
                    var domEvent = document.createEvent("CustomEvent");
                    domEvent.initCustomEvent(
                      name,
                      false,
                      true,
                      event2
                    );
                    return dispatch(legacyHandlers[name], domEvent);
                  };
                }
              } catch (e) {
              }
              return function() {
                return false;
              };
            })();
            var fireGlobalEvent = (function() {
              if (util.isNode) {
                return function() {
                  return process.emit.apply(process, arguments);
                };
              } else {
                if (!util.global) {
                  return function() {
                    return false;
                  };
                }
                return function(name) {
                  var methodName = "on" + name.toLowerCase();
                  var method = util.global[methodName];
                  if (!method) return false;
                  method.apply(util.global, [].slice.call(arguments, 1));
                  return true;
                };
              }
            })();
            function generatePromiseLifecycleEventObject(name, promise) {
              return { promise };
            }
            var eventToObjectGenerator = {
              promiseCreated: generatePromiseLifecycleEventObject,
              promiseFulfilled: generatePromiseLifecycleEventObject,
              promiseRejected: generatePromiseLifecycleEventObject,
              promiseResolved: generatePromiseLifecycleEventObject,
              promiseCancelled: generatePromiseLifecycleEventObject,
              promiseChained: function(name, promise, child) {
                return { promise, child };
              },
              warning: function(name, warning) {
                return { warning };
              },
              unhandledRejection: function(name, reason, promise) {
                return { reason, promise };
              },
              rejectionHandled: generatePromiseLifecycleEventObject
            };
            var activeFireEvent = function(name) {
              var globalEventFired = false;
              try {
                globalEventFired = fireGlobalEvent.apply(null, arguments);
              } catch (e) {
                async.throwLater(e);
                globalEventFired = true;
              }
              var domEventFired = false;
              try {
                domEventFired = fireDomEvent(
                  name,
                  eventToObjectGenerator[name].apply(null, arguments)
                );
              } catch (e) {
                async.throwLater(e);
                domEventFired = true;
              }
              return domEventFired || globalEventFired;
            };
            Promise3.config = function(opts) {
              opts = Object(opts);
              if ("longStackTraces" in opts) {
                if (opts.longStackTraces) {
                  Promise3.longStackTraces();
                } else if (!opts.longStackTraces && Promise3.hasLongStackTraces()) {
                  disableLongStackTraces();
                }
              }
              if ("warnings" in opts) {
                var warningsOption = opts.warnings;
                config.warnings = !!warningsOption;
                wForgottenReturn = config.warnings;
                if (util.isObject(warningsOption)) {
                  if ("wForgottenReturn" in warningsOption) {
                    wForgottenReturn = !!warningsOption.wForgottenReturn;
                  }
                }
              }
              if ("cancellation" in opts && opts.cancellation && !config.cancellation) {
                if (async.haveItemsQueued()) {
                  throw new Error(
                    "cannot enable cancellation after promises are in use"
                  );
                }
                Promise3.prototype._clearCancellationData = cancellationClearCancellationData;
                Promise3.prototype._propagateFrom = cancellationPropagateFrom;
                Promise3.prototype._onCancel = cancellationOnCancel;
                Promise3.prototype._setOnCancel = cancellationSetOnCancel;
                Promise3.prototype._attachCancellationCallback = cancellationAttachCancellationCallback;
                Promise3.prototype._execute = cancellationExecute;
                propagateFromFunction = cancellationPropagateFrom;
                config.cancellation = true;
              }
              if ("monitoring" in opts) {
                if (opts.monitoring && !config.monitoring) {
                  config.monitoring = true;
                  Promise3.prototype._fireEvent = activeFireEvent;
                } else if (!opts.monitoring && config.monitoring) {
                  config.monitoring = false;
                  Promise3.prototype._fireEvent = defaultFireEvent;
                }
              }
              if ("asyncHooks" in opts && util.nodeSupportsAsyncResource) {
                var prev = config.asyncHooks;
                var cur = !!opts.asyncHooks;
                if (prev !== cur) {
                  config.asyncHooks = cur;
                  if (cur) {
                    enableAsyncHooks();
                  } else {
                    disableAsyncHooks();
                  }
                }
              }
              return Promise3;
            };
            function defaultFireEvent() {
              return false;
            }
            Promise3.prototype._fireEvent = defaultFireEvent;
            Promise3.prototype._execute = function(executor, resolve2, reject2) {
              try {
                executor(resolve2, reject2);
              } catch (e) {
                return e;
              }
            };
            Promise3.prototype._onCancel = function() {
            };
            Promise3.prototype._setOnCancel = function(handler) {
              ;
            };
            Promise3.prototype._attachCancellationCallback = function(onCancel) {
              ;
            };
            Promise3.prototype._captureStackTrace = function() {
            };
            Promise3.prototype._attachExtraTrace = function() {
            };
            Promise3.prototype._dereferenceTrace = function() {
            };
            Promise3.prototype._clearCancellationData = function() {
            };
            Promise3.prototype._propagateFrom = function(parent, flags) {
              ;
              ;
            };
            function cancellationExecute(executor, resolve2, reject2) {
              var promise = this;
              try {
                executor(resolve2, reject2, function(onCancel) {
                  if (typeof onCancel !== "function") {
                    throw new TypeError("onCancel must be a function, got: " + util.toString(onCancel));
                  }
                  promise._attachCancellationCallback(onCancel);
                });
              } catch (e) {
                return e;
              }
            }
            function cancellationAttachCancellationCallback(onCancel) {
              if (!this._isCancellable()) return this;
              var previousOnCancel = this._onCancel();
              if (previousOnCancel !== void 0) {
                if (util.isArray(previousOnCancel)) {
                  previousOnCancel.push(onCancel);
                } else {
                  this._setOnCancel([previousOnCancel, onCancel]);
                }
              } else {
                this._setOnCancel(onCancel);
              }
            }
            function cancellationOnCancel() {
              return this._onCancelField;
            }
            function cancellationSetOnCancel(onCancel) {
              this._onCancelField = onCancel;
            }
            function cancellationClearCancellationData() {
              this._cancellationParent = void 0;
              this._onCancelField = void 0;
            }
            function cancellationPropagateFrom(parent, flags) {
              if ((flags & 1) !== 0) {
                this._cancellationParent = parent;
                var branchesRemainingToCancel = parent._branchesRemainingToCancel;
                if (branchesRemainingToCancel === void 0) {
                  branchesRemainingToCancel = 0;
                }
                parent._branchesRemainingToCancel = branchesRemainingToCancel + 1;
              }
              if ((flags & 2) !== 0 && parent._isBound()) {
                this._setBoundTo(parent._boundTo);
              }
            }
            function bindingPropagateFrom(parent, flags) {
              if ((flags & 2) !== 0 && parent._isBound()) {
                this._setBoundTo(parent._boundTo);
              }
            }
            var propagateFromFunction = bindingPropagateFrom;
            function boundValueFunction() {
              var ret2 = this._boundTo;
              if (ret2 !== void 0) {
                if (ret2 instanceof Promise3) {
                  if (ret2.isFulfilled()) {
                    return ret2.value();
                  } else {
                    return void 0;
                  }
                }
              }
              return ret2;
            }
            function longStackTracesCaptureStackTrace() {
              this._trace = new CapturedTrace(this._peekContext());
            }
            function longStackTracesAttachExtraTrace(error, ignoreSelf) {
              if (canAttachTrace2(error)) {
                var trace = this._trace;
                if (trace !== void 0) {
                  if (ignoreSelf) trace = trace._parent;
                }
                if (trace !== void 0) {
                  trace.attachExtraTrace(error);
                } else if (!error.__stackCleaned__) {
                  var parsed = parseStackAndMessage(error);
                  util.notEnumerableProp(
                    error,
                    "stack",
                    parsed.message + "\n" + parsed.stack.join("\n")
                  );
                  util.notEnumerableProp(error, "__stackCleaned__", true);
                }
              }
            }
            function longStackTracesDereferenceTrace() {
              this._trace = void 0;
            }
            function checkForgottenReturns(returnValue, promiseCreated, name, promise, parent) {
              if (returnValue === void 0 && promiseCreated !== null && wForgottenReturn) {
                if (parent !== void 0 && parent._returnedNonUndefined()) return;
                if ((promise._bitField & 65535) === 0) return;
                if (name) name = name + " ";
                var handlerLine = "";
                var creatorLine = "";
                if (promiseCreated._trace) {
                  var traceLines = promiseCreated._trace.stack.split("\n");
                  var stack = cleanStack(traceLines);
                  for (var i = stack.length - 1; i >= 0; --i) {
                    var line = stack[i];
                    if (!nodeFramePattern.test(line)) {
                      var lineMatches = line.match(parseLinePattern);
                      if (lineMatches) {
                        handlerLine = "at " + lineMatches[1] + ":" + lineMatches[2] + ":" + lineMatches[3] + " ";
                      }
                      break;
                    }
                  }
                  if (stack.length > 0) {
                    var firstUserLine = stack[0];
                    for (var i = 0; i < traceLines.length; ++i) {
                      if (traceLines[i] === firstUserLine) {
                        if (i > 0) {
                          creatorLine = "\n" + traceLines[i - 1];
                        }
                        break;
                      }
                    }
                  }
                }
                var msg = "a promise was created in a " + name + "handler " + handlerLine + "but was not returned from it, see http://goo.gl/rRqMUw" + creatorLine;
                promise._warn(msg, true, promiseCreated);
              }
            }
            function deprecated(name, replacement) {
              var message = name + " is deprecated and will be removed in a future version.";
              if (replacement) message += " Use " + replacement + " instead.";
              return warn(message);
            }
            function warn(message, shouldUseOwnTrace, promise) {
              if (!config.warnings) return;
              var warning = new Warning(message);
              var ctx;
              if (shouldUseOwnTrace) {
                promise._attachExtraTrace(warning);
              } else if (config.longStackTraces && (ctx = Promise3._peekContext())) {
                ctx.attachExtraTrace(warning);
              } else {
                var parsed = parseStackAndMessage(warning);
                warning.stack = parsed.message + "\n" + parsed.stack.join("\n");
              }
              if (!activeFireEvent("warning", warning)) {
                formatAndLogError(warning, "", true);
              }
            }
            function reconstructStack(message, stacks) {
              for (var i = 0; i < stacks.length - 1; ++i) {
                stacks[i].push("From previous event:");
                stacks[i] = stacks[i].join("\n");
              }
              if (i < stacks.length) {
                stacks[i] = stacks[i].join("\n");
              }
              return message + "\n" + stacks.join("\n");
            }
            function removeDuplicateOrEmptyJumps(stacks) {
              for (var i = 0; i < stacks.length; ++i) {
                if (stacks[i].length === 0 || i + 1 < stacks.length && stacks[i][0] === stacks[i + 1][0]) {
                  stacks.splice(i, 1);
                  i--;
                }
              }
            }
            function removeCommonRoots(stacks) {
              var current = stacks[0];
              for (var i = 1; i < stacks.length; ++i) {
                var prev = stacks[i];
                var currentLastIndex = current.length - 1;
                var currentLastLine = current[currentLastIndex];
                var commonRootMeetPoint = -1;
                for (var j = prev.length - 1; j >= 0; --j) {
                  if (prev[j] === currentLastLine) {
                    commonRootMeetPoint = j;
                    break;
                  }
                }
                for (var j = commonRootMeetPoint; j >= 0; --j) {
                  var line = prev[j];
                  if (current[currentLastIndex] === line) {
                    current.pop();
                    currentLastIndex--;
                  } else {
                    break;
                  }
                }
                current = prev;
              }
            }
            function cleanStack(stack) {
              var ret2 = [];
              for (var i = 0; i < stack.length; ++i) {
                var line = stack[i];
                var isTraceLine = "    (No stack trace)" === line || stackFramePattern.test(line);
                var isInternalFrame = isTraceLine && shouldIgnore(line);
                if (isTraceLine && !isInternalFrame) {
                  if (indentStackFrames && line.charAt(0) !== " ") {
                    line = "    " + line;
                  }
                  ret2.push(line);
                }
              }
              return ret2;
            }
            function stackFramesAsArray(error) {
              var stack = error.stack.replace(/\s+$/g, "").split("\n");
              for (var i = 0; i < stack.length; ++i) {
                var line = stack[i];
                if ("    (No stack trace)" === line || stackFramePattern.test(line)) {
                  break;
                }
              }
              if (i > 0 && error.name != "SyntaxError") {
                stack = stack.slice(i);
              }
              return stack;
            }
            function parseStackAndMessage(error) {
              var stack = error.stack;
              var message = error.toString();
              stack = typeof stack === "string" && stack.length > 0 ? stackFramesAsArray(error) : ["    (No stack trace)"];
              return {
                message,
                stack: error.name == "SyntaxError" ? stack : cleanStack(stack)
              };
            }
            function formatAndLogError(error, title, isSoft) {
              if (typeof console !== "undefined") {
                var message;
                if (util.isObject(error)) {
                  var stack = error.stack;
                  message = title + formatStack(stack, error);
                } else {
                  message = title + String(error);
                }
                if (typeof printWarning === "function") {
                  printWarning(message, isSoft);
                } else if (typeof console.log === "function" || typeof console.log === "object") {
                  console.log(message);
                }
              }
            }
            function fireRejectionEvent(name, localHandler, reason, promise) {
              var localEventFired = false;
              try {
                if (typeof localHandler === "function") {
                  localEventFired = true;
                  if (name === "rejectionHandled") {
                    localHandler(promise);
                  } else {
                    localHandler(reason, promise);
                  }
                }
              } catch (e) {
                async.throwLater(e);
              }
              if (name === "unhandledRejection") {
                if (!activeFireEvent(name, reason, promise) && !localEventFired) {
                  formatAndLogError(reason, "Unhandled rejection ");
                }
              } else {
                activeFireEvent(name, promise);
              }
            }
            function formatNonError(obj2) {
              var str;
              if (typeof obj2 === "function") {
                str = "[function " + (obj2.name || "anonymous") + "]";
              } else {
                str = obj2 && typeof obj2.toString === "function" ? obj2.toString() : util.toString(obj2);
                var ruselessToString = /\[object [a-zA-Z0-9$_]+\]/;
                if (ruselessToString.test(str)) {
                  try {
                    var newStr = JSON.stringify(obj2);
                    str = newStr;
                  } catch (e) {
                  }
                }
                if (str.length === 0) {
                  str = "(empty array)";
                }
              }
              return "(<" + snip(str) + ">, no stack trace)";
            }
            function snip(str) {
              var maxChars = 41;
              if (str.length < maxChars) {
                return str;
              }
              return str.substr(0, maxChars - 3) + "...";
            }
            function longStackTracesIsSupported() {
              return typeof captureStackTrace === "function";
            }
            var shouldIgnore = function() {
              return false;
            };
            var parseLineInfoRegex = /[\/<\(]([^:\/]+):(\d+):(?:\d+)\)?\s*$/;
            function parseLineInfo(line) {
              var matches = line.match(parseLineInfoRegex);
              if (matches) {
                return {
                  fileName: matches[1],
                  line: parseInt(matches[2], 10)
                };
              }
            }
            function setBounds(firstLineError, lastLineError) {
              if (!longStackTracesIsSupported()) return;
              var firstStackLines = (firstLineError.stack || "").split("\n");
              var lastStackLines = (lastLineError.stack || "").split("\n");
              var firstIndex = -1;
              var lastIndex = -1;
              var firstFileName;
              var lastFileName;
              for (var i = 0; i < firstStackLines.length; ++i) {
                var result = parseLineInfo(firstStackLines[i]);
                if (result) {
                  firstFileName = result.fileName;
                  firstIndex = result.line;
                  break;
                }
              }
              for (var i = 0; i < lastStackLines.length; ++i) {
                var result = parseLineInfo(lastStackLines[i]);
                if (result) {
                  lastFileName = result.fileName;
                  lastIndex = result.line;
                  break;
                }
              }
              if (firstIndex < 0 || lastIndex < 0 || !firstFileName || !lastFileName || firstFileName !== lastFileName || firstIndex >= lastIndex) {
                return;
              }
              shouldIgnore = function(line) {
                if (bluebirdFramePattern.test(line)) return true;
                var info = parseLineInfo(line);
                if (info) {
                  if (info.fileName === firstFileName && (firstIndex <= info.line && info.line <= lastIndex)) {
                    return true;
                  }
                }
                return false;
              };
            }
            function CapturedTrace(parent) {
              this._parent = parent;
              this._promisesCreated = 0;
              var length = this._length = 1 + (parent === void 0 ? 0 : parent._length);
              captureStackTrace(this, CapturedTrace);
              if (length > 32) this.uncycle();
            }
            util.inherits(CapturedTrace, Error);
            Context.CapturedTrace = CapturedTrace;
            CapturedTrace.prototype.uncycle = function() {
              var length = this._length;
              if (length < 2) return;
              var nodes = [];
              var stackToIndex = {};
              for (var i = 0, node = this; node !== void 0; ++i) {
                nodes.push(node);
                node = node._parent;
              }
              length = this._length = i;
              for (var i = length - 1; i >= 0; --i) {
                var stack = nodes[i].stack;
                if (stackToIndex[stack] === void 0) {
                  stackToIndex[stack] = i;
                }
              }
              for (var i = 0; i < length; ++i) {
                var currentStack = nodes[i].stack;
                var index = stackToIndex[currentStack];
                if (index !== void 0 && index !== i) {
                  if (index > 0) {
                    nodes[index - 1]._parent = void 0;
                    nodes[index - 1]._length = 1;
                  }
                  nodes[i]._parent = void 0;
                  nodes[i]._length = 1;
                  var cycleEdgeNode = i > 0 ? nodes[i - 1] : this;
                  if (index < length - 1) {
                    cycleEdgeNode._parent = nodes[index + 1];
                    cycleEdgeNode._parent.uncycle();
                    cycleEdgeNode._length = cycleEdgeNode._parent._length + 1;
                  } else {
                    cycleEdgeNode._parent = void 0;
                    cycleEdgeNode._length = 1;
                  }
                  var currentChildLength = cycleEdgeNode._length + 1;
                  for (var j = i - 2; j >= 0; --j) {
                    nodes[j]._length = currentChildLength;
                    currentChildLength++;
                  }
                  return;
                }
              }
            };
            CapturedTrace.prototype.attachExtraTrace = function(error) {
              if (error.__stackCleaned__) return;
              this.uncycle();
              var parsed = parseStackAndMessage(error);
              var message = parsed.message;
              var stacks = [parsed.stack];
              var trace = this;
              while (trace !== void 0) {
                stacks.push(cleanStack(trace.stack.split("\n")));
                trace = trace._parent;
              }
              removeCommonRoots(stacks);
              removeDuplicateOrEmptyJumps(stacks);
              util.notEnumerableProp(error, "stack", reconstructStack(message, stacks));
              util.notEnumerableProp(error, "__stackCleaned__", true);
            };
            var captureStackTrace = (function stackDetection() {
              var v8stackFramePattern = /^\s*at\s*/;
              var v8stackFormatter = function(stack, error) {
                if (typeof stack === "string") return stack;
                if (error.name !== void 0 && error.message !== void 0) {
                  return error.toString();
                }
                return formatNonError(error);
              };
              if (typeof Error.stackTraceLimit === "number" && typeof Error.captureStackTrace === "function") {
                Error.stackTraceLimit += 6;
                stackFramePattern = v8stackFramePattern;
                formatStack = v8stackFormatter;
                var captureStackTrace2 = Error.captureStackTrace;
                shouldIgnore = function(line) {
                  return bluebirdFramePattern.test(line);
                };
                return function(receiver2, ignoreUntil) {
                  Error.stackTraceLimit += 6;
                  captureStackTrace2(receiver2, ignoreUntil);
                  Error.stackTraceLimit -= 6;
                };
              }
              var err2 = new Error();
              if (typeof err2.stack === "string" && err2.stack.split("\n")[0].indexOf("stackDetection@") >= 0) {
                stackFramePattern = /@/;
                formatStack = v8stackFormatter;
                indentStackFrames = true;
                return function captureStackTrace3(o) {
                  o.stack = new Error().stack;
                };
              }
              var hasStackAfterThrow;
              try {
                throw new Error();
              } catch (e) {
                hasStackAfterThrow = "stack" in e;
              }
              if (!("stack" in err2) && hasStackAfterThrow && typeof Error.stackTraceLimit === "number") {
                stackFramePattern = v8stackFramePattern;
                formatStack = v8stackFormatter;
                return function captureStackTrace3(o) {
                  Error.stackTraceLimit += 6;
                  try {
                    throw new Error();
                  } catch (e) {
                    o.stack = e.stack;
                  }
                  Error.stackTraceLimit -= 6;
                };
              }
              formatStack = function(stack, error) {
                if (typeof stack === "string") return stack;
                if ((typeof error === "object" || typeof error === "function") && error.name !== void 0 && error.message !== void 0) {
                  return error.toString();
                }
                return formatNonError(error);
              };
              return null;
            })([]);
            if (typeof console !== "undefined" && typeof console.warn !== "undefined") {
              printWarning = function(message) {
                console.warn(message);
              };
              if (util.isNode && process.stderr.isTTY) {
                printWarning = function(message, isSoft) {
                  var color = isSoft ? "\x1B[33m" : "\x1B[31m";
                  console.warn(color + message + "\x1B[0m\n");
                };
              } else if (!util.isNode && typeof new Error().stack === "string") {
                printWarning = function(message, isSoft) {
                  console.warn(
                    "%c" + message,
                    isSoft ? "color: darkorange" : "color: red"
                  );
                };
              }
            }
            var config = {
              warnings,
              longStackTraces: false,
              cancellation: false,
              monitoring: false,
              asyncHooks: false
            };
            if (longStackTraces) Promise3.longStackTraces();
            return {
              asyncHooks: function() {
                return config.asyncHooks;
              },
              longStackTraces: function() {
                return config.longStackTraces;
              },
              warnings: function() {
                return config.warnings;
              },
              cancellation: function() {
                return config.cancellation;
              },
              monitoring: function() {
                return config.monitoring;
              },
              propagateFromFunction: function() {
                return propagateFromFunction;
              },
              boundValueFunction: function() {
                return boundValueFunction;
              },
              checkForgottenReturns,
              setBounds,
              warn,
              deprecated,
              CapturedTrace,
              fireDomEvent,
              fireGlobalEvent
            };
          };
        }, { "./errors": 12, "./es5": 13, "./util": 36 }], 10: [function(_dereq_2, module2, exports2) {
          "use strict";
          module2.exports = function(Promise3) {
            function returner() {
              return this.value;
            }
            function thrower2() {
              throw this.reason;
            }
            Promise3.prototype["return"] = Promise3.prototype.thenReturn = function(value) {
              if (value instanceof Promise3) value.suppressUnhandledRejections();
              return this._then(
                returner,
                void 0,
                void 0,
                { value },
                void 0
              );
            };
            Promise3.prototype["throw"] = Promise3.prototype.thenThrow = function(reason) {
              return this._then(
                thrower2,
                void 0,
                void 0,
                { reason },
                void 0
              );
            };
            Promise3.prototype.catchThrow = function(reason) {
              if (arguments.length <= 1) {
                return this._then(
                  void 0,
                  thrower2,
                  void 0,
                  { reason },
                  void 0
                );
              } else {
                var _reason = arguments[1];
                var handler = function() {
                  throw _reason;
                };
                return this.caught(reason, handler);
              }
            };
            Promise3.prototype.catchReturn = function(value) {
              if (arguments.length <= 1) {
                if (value instanceof Promise3) value.suppressUnhandledRejections();
                return this._then(
                  void 0,
                  returner,
                  void 0,
                  { value },
                  void 0
                );
              } else {
                var _value = arguments[1];
                if (_value instanceof Promise3) _value.suppressUnhandledRejections();
                var handler = function() {
                  return _value;
                };
                return this.caught(value, handler);
              }
            };
          };
        }, {}], 11: [function(_dereq_2, module2, exports2) {
          "use strict";
          module2.exports = function(Promise3, INTERNAL) {
            var PromiseReduce = Promise3.reduce;
            var PromiseAll = Promise3.all;
            function promiseAllThis() {
              return PromiseAll(this);
            }
            function PromiseMapSeries(promises, fn) {
              return PromiseReduce(promises, fn, INTERNAL, INTERNAL);
            }
            Promise3.prototype.each = function(fn) {
              return PromiseReduce(this, fn, INTERNAL, 0)._then(promiseAllThis, void 0, void 0, this, void 0);
            };
            Promise3.prototype.mapSeries = function(fn) {
              return PromiseReduce(this, fn, INTERNAL, INTERNAL);
            };
            Promise3.each = function(promises, fn) {
              return PromiseReduce(promises, fn, INTERNAL, 0)._then(promiseAllThis, void 0, void 0, promises, void 0);
            };
            Promise3.mapSeries = PromiseMapSeries;
          };
        }, {}], 12: [function(_dereq_2, module2, exports2) {
          "use strict";
          var es52 = _dereq_2("./es5");
          var Objectfreeze = es52.freeze;
          var util = _dereq_2("./util");
          var inherits2 = util.inherits;
          var notEnumerableProp2 = util.notEnumerableProp;
          function subError(nameProperty, defaultMessage) {
            function SubError(message) {
              if (!(this instanceof SubError)) return new SubError(message);
              notEnumerableProp2(
                this,
                "message",
                typeof message === "string" ? message : defaultMessage
              );
              notEnumerableProp2(this, "name", nameProperty);
              if (Error.captureStackTrace) {
                Error.captureStackTrace(this, this.constructor);
              } else {
                Error.call(this);
              }
            }
            inherits2(SubError, Error);
            return SubError;
          }
          var _TypeError, _RangeError;
          var Warning = subError("Warning", "warning");
          var CancellationError = subError("CancellationError", "cancellation error");
          var TimeoutError = subError("TimeoutError", "timeout error");
          var AggregateError = subError("AggregateError", "aggregate error");
          try {
            _TypeError = TypeError;
            _RangeError = RangeError;
          } catch (e) {
            _TypeError = subError("TypeError", "type error");
            _RangeError = subError("RangeError", "range error");
          }
          var methods = "join pop push shift unshift slice filter forEach some every map indexOf lastIndexOf reduce reduceRight sort reverse".split(" ");
          for (var i = 0; i < methods.length; ++i) {
            if (typeof Array.prototype[methods[i]] === "function") {
              AggregateError.prototype[methods[i]] = Array.prototype[methods[i]];
            }
          }
          es52.defineProperty(AggregateError.prototype, "length", {
            value: 0,
            configurable: false,
            writable: true,
            enumerable: true
          });
          AggregateError.prototype["isOperational"] = true;
          var level = 0;
          AggregateError.prototype.toString = function() {
            var indent = Array(level * 4 + 1).join(" ");
            var ret2 = "\n" + indent + "AggregateError of:\n";
            level++;
            indent = Array(level * 4 + 1).join(" ");
            for (var i2 = 0; i2 < this.length; ++i2) {
              var str = this[i2] === this ? "[Circular AggregateError]" : this[i2] + "";
              var lines = str.split("\n");
              for (var j = 0; j < lines.length; ++j) {
                lines[j] = indent + lines[j];
              }
              str = lines.join("\n");
              ret2 += str + "\n";
            }
            level--;
            return ret2;
          };
          function OperationalError(message) {
            if (!(this instanceof OperationalError))
              return new OperationalError(message);
            notEnumerableProp2(this, "name", "OperationalError");
            notEnumerableProp2(this, "message", message);
            this.cause = message;
            this["isOperational"] = true;
            if (message instanceof Error) {
              notEnumerableProp2(this, "message", message.message);
              notEnumerableProp2(this, "stack", message.stack);
            } else if (Error.captureStackTrace) {
              Error.captureStackTrace(this, this.constructor);
            }
          }
          inherits2(OperationalError, Error);
          var errorTypes = Error["__BluebirdErrorTypes__"];
          if (!errorTypes) {
            errorTypes = Objectfreeze({
              CancellationError,
              TimeoutError,
              OperationalError,
              RejectionError: OperationalError,
              AggregateError
            });
            es52.defineProperty(Error, "__BluebirdErrorTypes__", {
              value: errorTypes,
              writable: false,
              enumerable: false,
              configurable: false
            });
          }
          module2.exports = {
            Error,
            TypeError: _TypeError,
            RangeError: _RangeError,
            CancellationError: errorTypes.CancellationError,
            OperationalError: errorTypes.OperationalError,
            TimeoutError: errorTypes.TimeoutError,
            AggregateError: errorTypes.AggregateError,
            Warning
          };
        }, { "./es5": 13, "./util": 36 }], 13: [function(_dereq_2, module2, exports2) {
          var isES5 = (function() {
            "use strict";
            return this === void 0;
          })();
          if (isES5) {
            module2.exports = {
              freeze: Object.freeze,
              defineProperty: Object.defineProperty,
              getDescriptor: Object.getOwnPropertyDescriptor,
              keys: Object.keys,
              names: Object.getOwnPropertyNames,
              getPrototypeOf: Object.getPrototypeOf,
              isArray: Array.isArray,
              isES5,
              propertyIsWritable: function(obj2, prop) {
                var descriptor = Object.getOwnPropertyDescriptor(obj2, prop);
                return !!(!descriptor || descriptor.writable || descriptor.set);
              }
            };
          } else {
            var has = {}.hasOwnProperty;
            var str = {}.toString;
            var proto = {}.constructor.prototype;
            var ObjectKeys = function(o) {
              var ret2 = [];
              for (var key in o) {
                if (has.call(o, key)) {
                  ret2.push(key);
                }
              }
              return ret2;
            };
            var ObjectGetDescriptor = function(o, key) {
              return { value: o[key] };
            };
            var ObjectDefineProperty = function(o, key, desc) {
              o[key] = desc.value;
              return o;
            };
            var ObjectFreeze = function(obj2) {
              return obj2;
            };
            var ObjectGetPrototypeOf = function(obj2) {
              try {
                return Object(obj2).constructor.prototype;
              } catch (e) {
                return proto;
              }
            };
            var ArrayIsArray = function(obj2) {
              try {
                return str.call(obj2) === "[object Array]";
              } catch (e) {
                return false;
              }
            };
            module2.exports = {
              isArray: ArrayIsArray,
              keys: ObjectKeys,
              names: ObjectKeys,
              defineProperty: ObjectDefineProperty,
              getDescriptor: ObjectGetDescriptor,
              freeze: ObjectFreeze,
              getPrototypeOf: ObjectGetPrototypeOf,
              isES5,
              propertyIsWritable: function() {
                return true;
              }
            };
          }
        }, {}], 14: [function(_dereq_2, module2, exports2) {
          "use strict";
          module2.exports = function(Promise3, INTERNAL) {
            var PromiseMap = Promise3.map;
            Promise3.prototype.filter = function(fn, options) {
              return PromiseMap(this, fn, options, INTERNAL);
            };
            Promise3.filter = function(promises, fn, options) {
              return PromiseMap(promises, fn, options, INTERNAL);
            };
          };
        }, {}], 15: [function(_dereq_2, module2, exports2) {
          "use strict";
          module2.exports = function(Promise3, tryConvertToPromise, NEXT_FILTER) {
            var util = _dereq_2("./util");
            var CancellationError = Promise3.CancellationError;
            var errorObj2 = util.errorObj;
            var catchFilter = _dereq_2("./catch_filter")(NEXT_FILTER);
            function PassThroughHandlerContext(promise, type, handler) {
              this.promise = promise;
              this.type = type;
              this.handler = handler;
              this.called = false;
              this.cancelPromise = null;
            }
            PassThroughHandlerContext.prototype.isFinallyHandler = function() {
              return this.type === 0;
            };
            function FinallyHandlerCancelReaction(finallyHandler2) {
              this.finallyHandler = finallyHandler2;
            }
            FinallyHandlerCancelReaction.prototype._resultCancelled = function() {
              checkCancel(this.finallyHandler);
            };
            function checkCancel(ctx, reason) {
              if (ctx.cancelPromise != null) {
                if (arguments.length > 1) {
                  ctx.cancelPromise._reject(reason);
                } else {
                  ctx.cancelPromise._cancel();
                }
                ctx.cancelPromise = null;
                return true;
              }
              return false;
            }
            function succeed() {
              return finallyHandler.call(this, this.promise._target()._settledValue());
            }
            function fail(reason) {
              if (checkCancel(this, reason)) return;
              errorObj2.e = reason;
              return errorObj2;
            }
            function finallyHandler(reasonOrValue) {
              var promise = this.promise;
              var handler = this.handler;
              if (!this.called) {
                this.called = true;
                var ret2 = this.isFinallyHandler() ? handler.call(promise._boundValue()) : handler.call(promise._boundValue(), reasonOrValue);
                if (ret2 === NEXT_FILTER) {
                  return ret2;
                } else if (ret2 !== void 0) {
                  promise._setReturnedNonUndefined();
                  var maybePromise = tryConvertToPromise(ret2, promise);
                  if (maybePromise instanceof Promise3) {
                    if (this.cancelPromise != null) {
                      if (maybePromise._isCancelled()) {
                        var reason = new CancellationError("late cancellation observer");
                        promise._attachExtraTrace(reason);
                        errorObj2.e = reason;
                        return errorObj2;
                      } else if (maybePromise.isPending()) {
                        maybePromise._attachCancellationCallback(
                          new FinallyHandlerCancelReaction(this)
                        );
                      }
                    }
                    return maybePromise._then(
                      succeed,
                      fail,
                      void 0,
                      this,
                      void 0
                    );
                  }
                }
              }
              if (promise.isRejected()) {
                checkCancel(this);
                errorObj2.e = reasonOrValue;
                return errorObj2;
              } else {
                checkCancel(this);
                return reasonOrValue;
              }
            }
            Promise3.prototype._passThrough = function(handler, type, success, fail2) {
              if (typeof handler !== "function") return this.then();
              return this._then(
                success,
                fail2,
                void 0,
                new PassThroughHandlerContext(this, type, handler),
                void 0
              );
            };
            Promise3.prototype.lastly = Promise3.prototype["finally"] = function(handler) {
              return this._passThrough(
                handler,
                0,
                finallyHandler,
                finallyHandler
              );
            };
            Promise3.prototype.tap = function(handler) {
              return this._passThrough(handler, 1, finallyHandler);
            };
            Promise3.prototype.tapCatch = function(handlerOrPredicate) {
              var len = arguments.length;
              if (len === 1) {
                return this._passThrough(
                  handlerOrPredicate,
                  1,
                  void 0,
                  finallyHandler
                );
              } else {
                var catchInstances = new Array(len - 1), j = 0, i;
                for (i = 0; i < len - 1; ++i) {
                  var item = arguments[i];
                  if (util.isObject(item)) {
                    catchInstances[j++] = item;
                  } else {
                    return Promise3.reject(new TypeError(
                      "tapCatch statement predicate: expecting an object but got " + util.classString(item)
                    ));
                  }
                }
                catchInstances.length = j;
                var handler = arguments[i];
                return this._passThrough(
                  catchFilter(catchInstances, handler, this),
                  1,
                  void 0,
                  finallyHandler
                );
              }
            };
            return PassThroughHandlerContext;
          };
        }, { "./catch_filter": 7, "./util": 36 }], 16: [function(_dereq_2, module2, exports2) {
          "use strict";
          module2.exports = function(Promise3, apiRejection, INTERNAL, tryConvertToPromise, Proxyable, debug) {
            var errors = _dereq_2("./errors");
            var TypeError2 = errors.TypeError;
            var util = _dereq_2("./util");
            var errorObj2 = util.errorObj;
            var tryCatch2 = util.tryCatch;
            var yieldHandlers = [];
            function promiseFromYieldHandler(value, yieldHandlers2, traceParent) {
              for (var i = 0; i < yieldHandlers2.length; ++i) {
                traceParent._pushContext();
                var result = tryCatch2(yieldHandlers2[i])(value);
                traceParent._popContext();
                if (result === errorObj2) {
                  traceParent._pushContext();
                  var ret2 = Promise3.reject(errorObj2.e);
                  traceParent._popContext();
                  return ret2;
                }
                var maybePromise = tryConvertToPromise(result, traceParent);
                if (maybePromise instanceof Promise3) return maybePromise;
              }
              return null;
            }
            function PromiseSpawn(generatorFunction, receiver2, yieldHandler, stack) {
              if (debug.cancellation()) {
                var internal = new Promise3(INTERNAL);
                var _finallyPromise = this._finallyPromise = new Promise3(INTERNAL);
                this._promise = internal.lastly(function() {
                  return _finallyPromise;
                });
                internal._captureStackTrace();
                internal._setOnCancel(this);
              } else {
                var promise = this._promise = new Promise3(INTERNAL);
                promise._captureStackTrace();
              }
              this._stack = stack;
              this._generatorFunction = generatorFunction;
              this._receiver = receiver2;
              this._generator = void 0;
              this._yieldHandlers = typeof yieldHandler === "function" ? [yieldHandler].concat(yieldHandlers) : yieldHandlers;
              this._yieldedPromise = null;
              this._cancellationPhase = false;
            }
            util.inherits(PromiseSpawn, Proxyable);
            PromiseSpawn.prototype._isResolved = function() {
              return this._promise === null;
            };
            PromiseSpawn.prototype._cleanup = function() {
              this._promise = this._generator = null;
              if (debug.cancellation() && this._finallyPromise !== null) {
                this._finallyPromise._fulfill();
                this._finallyPromise = null;
              }
            };
            PromiseSpawn.prototype._promiseCancelled = function() {
              if (this._isResolved()) return;
              var implementsReturn = typeof this._generator["return"] !== "undefined";
              var result;
              if (!implementsReturn) {
                var reason = new Promise3.CancellationError(
                  "generator .return() sentinel"
                );
                Promise3.coroutine.returnSentinel = reason;
                this._promise._attachExtraTrace(reason);
                this._promise._pushContext();
                result = tryCatch2(this._generator["throw"]).call(
                  this._generator,
                  reason
                );
                this._promise._popContext();
              } else {
                this._promise._pushContext();
                result = tryCatch2(this._generator["return"]).call(
                  this._generator,
                  void 0
                );
                this._promise._popContext();
              }
              this._cancellationPhase = true;
              this._yieldedPromise = null;
              this._continue(result);
            };
            PromiseSpawn.prototype._promiseFulfilled = function(value) {
              this._yieldedPromise = null;
              this._promise._pushContext();
              var result = tryCatch2(this._generator.next).call(this._generator, value);
              this._promise._popContext();
              this._continue(result);
            };
            PromiseSpawn.prototype._promiseRejected = function(reason) {
              this._yieldedPromise = null;
              this._promise._attachExtraTrace(reason);
              this._promise._pushContext();
              var result = tryCatch2(this._generator["throw"]).call(this._generator, reason);
              this._promise._popContext();
              this._continue(result);
            };
            PromiseSpawn.prototype._resultCancelled = function() {
              if (this._yieldedPromise instanceof Promise3) {
                var promise = this._yieldedPromise;
                this._yieldedPromise = null;
                promise.cancel();
              }
            };
            PromiseSpawn.prototype.promise = function() {
              return this._promise;
            };
            PromiseSpawn.prototype._run = function() {
              this._generator = this._generatorFunction.call(this._receiver);
              this._receiver = this._generatorFunction = void 0;
              this._promiseFulfilled(void 0);
            };
            PromiseSpawn.prototype._continue = function(result) {
              var promise = this._promise;
              if (result === errorObj2) {
                this._cleanup();
                if (this._cancellationPhase) {
                  return promise.cancel();
                } else {
                  return promise._rejectCallback(result.e, false);
                }
              }
              var value = result.value;
              if (result.done === true) {
                this._cleanup();
                if (this._cancellationPhase) {
                  return promise.cancel();
                } else {
                  return promise._resolveCallback(value);
                }
              } else {
                var maybePromise = tryConvertToPromise(value, this._promise);
                if (!(maybePromise instanceof Promise3)) {
                  maybePromise = promiseFromYieldHandler(
                    maybePromise,
                    this._yieldHandlers,
                    this._promise
                  );
                  if (maybePromise === null) {
                    this._promiseRejected(
                      new TypeError2(
                        "A value %s was yielded that could not be treated as a promise\n\n    See http://goo.gl/MqrFmX\n\n".replace("%s", String(value)) + "From coroutine:\n" + this._stack.split("\n").slice(1, -7).join("\n")
                      )
                    );
                    return;
                  }
                }
                maybePromise = maybePromise._target();
                var bitField = maybePromise._bitField;
                ;
                if ((bitField & 50397184) === 0) {
                  this._yieldedPromise = maybePromise;
                  maybePromise._proxy(this, null);
                } else if ((bitField & 33554432) !== 0) {
                  Promise3._async.invoke(
                    this._promiseFulfilled,
                    this,
                    maybePromise._value()
                  );
                } else if ((bitField & 16777216) !== 0) {
                  Promise3._async.invoke(
                    this._promiseRejected,
                    this,
                    maybePromise._reason()
                  );
                } else {
                  this._promiseCancelled();
                }
              }
            };
            Promise3.coroutine = function(generatorFunction, options) {
              if (typeof generatorFunction !== "function") {
                throw new TypeError2("generatorFunction must be a function\n\n    See http://goo.gl/MqrFmX\n");
              }
              var yieldHandler = Object(options).yieldHandler;
              var PromiseSpawn$ = PromiseSpawn;
              var stack = new Error().stack;
              return function() {
                var generator = generatorFunction.apply(this, arguments);
                var spawn = new PromiseSpawn$(
                  void 0,
                  void 0,
                  yieldHandler,
                  stack
                );
                var ret2 = spawn.promise();
                spawn._generator = generator;
                spawn._promiseFulfilled(void 0);
                return ret2;
              };
            };
            Promise3.coroutine.addYieldHandler = function(fn) {
              if (typeof fn !== "function") {
                throw new TypeError2("expecting a function but got " + util.classString(fn));
              }
              yieldHandlers.push(fn);
            };
            Promise3.spawn = function(generatorFunction) {
              debug.deprecated("Promise.spawn()", "Promise.coroutine()");
              if (typeof generatorFunction !== "function") {
                return apiRejection("generatorFunction must be a function\n\n    See http://goo.gl/MqrFmX\n");
              }
              var spawn = new PromiseSpawn(generatorFunction, this);
              var ret2 = spawn.promise();
              spawn._run(Promise3.spawn);
              return ret2;
            };
          };
        }, { "./errors": 12, "./util": 36 }], 17: [function(_dereq_2, module2, exports2) {
          "use strict";
          module2.exports = function(Promise3, PromiseArray, tryConvertToPromise, INTERNAL, async) {
            var util = _dereq_2("./util");
            var canEvaluate2 = util.canEvaluate;
            var tryCatch2 = util.tryCatch;
            var errorObj2 = util.errorObj;
            var reject2;
            if (false) {
              if (canEvaluate2) {
                var thenCallback = function(i2) {
                  return new Function("value", "holder", "                             \n            'use strict';                                                    \n            holder.pIndex = value;                                           \n            holder.checkFulfillment(this);                                   \n            ".replace(/Index/g, i2));
                };
                var promiseSetter = function(i2) {
                  return new Function("promise", "holder", "                           \n            'use strict';                                                    \n            holder.pIndex = promise;                                         \n            ".replace(/Index/g, i2));
                };
                var generateHolderClass = function(total) {
                  var props = new Array(total);
                  for (var i2 = 0; i2 < props.length; ++i2) {
                    props[i2] = "this.p" + (i2 + 1);
                  }
                  var assignment = props.join(" = ") + " = null;";
                  var cancellationCode = "var promise;\n" + props.map(function(prop) {
                    return "                                                         \n                promise = " + prop + ";                                      \n                if (promise instanceof Promise) {                            \n                    promise.cancel();                                        \n                }                                                            \n            ";
                  }).join("\n");
                  var passedArguments = props.join(", ");
                  var name = "Holder$" + total;
                  var code = "return function(tryCatch, errorObj, Promise, async) {    \n            'use strict';                                                    \n            function [TheName](fn) {                                         \n                [TheProperties]                                              \n                this.fn = fn;                                                \n                this.asyncNeeded = true;                                     \n                this.now = 0;                                                \n            }                                                                \n                                                                             \n            [TheName].prototype._callFunction = function(promise) {          \n                promise._pushContext();                                      \n                var ret = tryCatch(this.fn)([ThePassedArguments]);           \n                promise._popContext();                                       \n                if (ret === errorObj) {                                      \n                    promise._rejectCallback(ret.e, false);                   \n                } else {                                                     \n                    promise._resolveCallback(ret);                           \n                }                                                            \n            };                                                               \n                                                                             \n            [TheName].prototype.checkFulfillment = function(promise) {       \n                var now = ++this.now;                                        \n                if (now === [TheTotal]) {                                    \n                    if (this.asyncNeeded) {                                  \n                        async.invoke(this._callFunction, this, promise);     \n                    } else {                                                 \n                        this._callFunction(promise);                         \n                    }                                                        \n                                                                             \n                }                                                            \n            };                                                               \n                                                                             \n            [TheName].prototype._resultCancelled = function() {              \n                [CancellationCode]                                           \n            };                                                               \n                                                                             \n            return [TheName];                                                \n        }(tryCatch, errorObj, Promise, async);                               \n        ";
                  code = code.replace(/\[TheName\]/g, name).replace(/\[TheTotal\]/g, total).replace(/\[ThePassedArguments\]/g, passedArguments).replace(/\[TheProperties\]/g, assignment).replace(/\[CancellationCode\]/g, cancellationCode);
                  return new Function("tryCatch", "errorObj", "Promise", "async", code)(tryCatch2, errorObj2, Promise3, async);
                };
                var holderClasses = [];
                var thenCallbacks = [];
                var promiseSetters = [];
                for (var i = 0; i < 8; ++i) {
                  holderClasses.push(generateHolderClass(i + 1));
                  thenCallbacks.push(thenCallback(i + 1));
                  promiseSetters.push(promiseSetter(i + 1));
                }
                reject2 = function(reason) {
                  this._reject(reason);
                };
              }
            }
            Promise3.join = function() {
              var last = arguments.length - 1;
              var fn;
              if (last > 0 && typeof arguments[last] === "function") {
                fn = arguments[last];
                if (false) {
                  if (last <= 8 && canEvaluate2) {
                    var ret2 = new Promise3(INTERNAL);
                    ret2._captureStackTrace();
                    var HolderClass = holderClasses[last - 1];
                    var holder = new HolderClass(fn);
                    var callbacks = thenCallbacks;
                    for (var i2 = 0; i2 < last; ++i2) {
                      var maybePromise = tryConvertToPromise(arguments[i2], ret2);
                      if (maybePromise instanceof Promise3) {
                        maybePromise = maybePromise._target();
                        var bitField = maybePromise._bitField;
                        ;
                        if ((bitField & 50397184) === 0) {
                          maybePromise._then(
                            callbacks[i2],
                            reject2,
                            void 0,
                            ret2,
                            holder
                          );
                          promiseSetters[i2](maybePromise, holder);
                          holder.asyncNeeded = false;
                        } else if ((bitField & 33554432) !== 0) {
                          callbacks[i2].call(
                            ret2,
                            maybePromise._value(),
                            holder
                          );
                        } else if ((bitField & 16777216) !== 0) {
                          ret2._reject(maybePromise._reason());
                        } else {
                          ret2._cancel();
                        }
                      } else {
                        callbacks[i2].call(ret2, maybePromise, holder);
                      }
                    }
                    if (!ret2._isFateSealed()) {
                      if (holder.asyncNeeded) {
                        var context = Promise3._getContext();
                        holder.fn = util.contextBind(context, holder.fn);
                      }
                      ret2._setAsyncGuaranteed();
                      ret2._setOnCancel(holder);
                    }
                    return ret2;
                  }
                }
              }
              var args = [].slice.call(arguments);
              ;
              if (fn) args.pop();
              var ret2 = new PromiseArray(args).promise();
              return fn !== void 0 ? ret2.spread(fn) : ret2;
            };
          };
        }, { "./util": 36 }], 18: [function(_dereq_2, module2, exports2) {
          "use strict";
          module2.exports = function(Promise3, PromiseArray, apiRejection, tryConvertToPromise, INTERNAL, debug) {
            var util = _dereq_2("./util");
            var tryCatch2 = util.tryCatch;
            var errorObj2 = util.errorObj;
            var async = Promise3._async;
            function MappingPromiseArray(promises, fn, limit, _filter) {
              this.constructor$(promises);
              this._promise._captureStackTrace();
              var context = Promise3._getContext();
              this._callback = util.contextBind(context, fn);
              this._preservedValues = _filter === INTERNAL ? new Array(this.length()) : null;
              this._limit = limit;
              this._inFlight = 0;
              this._queue = [];
              async.invoke(this._asyncInit, this, void 0);
              if (util.isArray(promises)) {
                for (var i = 0; i < promises.length; ++i) {
                  var maybePromise = promises[i];
                  if (maybePromise instanceof Promise3) {
                    maybePromise.suppressUnhandledRejections();
                  }
                }
              }
            }
            util.inherits(MappingPromiseArray, PromiseArray);
            MappingPromiseArray.prototype._asyncInit = function() {
              this._init$(void 0, -2);
            };
            MappingPromiseArray.prototype._init = function() {
            };
            MappingPromiseArray.prototype._promiseFulfilled = function(value, index) {
              var values = this._values;
              var length = this.length();
              var preservedValues = this._preservedValues;
              var limit = this._limit;
              if (index < 0) {
                index = index * -1 - 1;
                values[index] = value;
                if (limit >= 1) {
                  this._inFlight--;
                  this._drainQueue();
                  if (this._isResolved()) return true;
                }
              } else {
                if (limit >= 1 && this._inFlight >= limit) {
                  values[index] = value;
                  this._queue.push(index);
                  return false;
                }
                if (preservedValues !== null) preservedValues[index] = value;
                var promise = this._promise;
                var callback = this._callback;
                var receiver2 = promise._boundValue();
                promise._pushContext();
                var ret2 = tryCatch2(callback).call(receiver2, value, index, length);
                var promiseCreated = promise._popContext();
                debug.checkForgottenReturns(
                  ret2,
                  promiseCreated,
                  preservedValues !== null ? "Promise.filter" : "Promise.map",
                  promise
                );
                if (ret2 === errorObj2) {
                  this._reject(ret2.e);
                  return true;
                }
                var maybePromise = tryConvertToPromise(ret2, this._promise);
                if (maybePromise instanceof Promise3) {
                  maybePromise = maybePromise._target();
                  var bitField = maybePromise._bitField;
                  ;
                  if ((bitField & 50397184) === 0) {
                    if (limit >= 1) this._inFlight++;
                    values[index] = maybePromise;
                    maybePromise._proxy(this, (index + 1) * -1);
                    return false;
                  } else if ((bitField & 33554432) !== 0) {
                    ret2 = maybePromise._value();
                  } else if ((bitField & 16777216) !== 0) {
                    this._reject(maybePromise._reason());
                    return true;
                  } else {
                    this._cancel();
                    return true;
                  }
                }
                values[index] = ret2;
              }
              var totalResolved = ++this._totalResolved;
              if (totalResolved >= length) {
                if (preservedValues !== null) {
                  this._filter(values, preservedValues);
                } else {
                  this._resolve(values);
                }
                return true;
              }
              return false;
            };
            MappingPromiseArray.prototype._drainQueue = function() {
              var queue = this._queue;
              var limit = this._limit;
              var values = this._values;
              while (queue.length > 0 && this._inFlight < limit) {
                if (this._isResolved()) return;
                var index = queue.pop();
                this._promiseFulfilled(values[index], index);
              }
            };
            MappingPromiseArray.prototype._filter = function(booleans, values) {
              var len = values.length;
              var ret2 = new Array(len);
              var j = 0;
              for (var i = 0; i < len; ++i) {
                if (booleans[i]) ret2[j++] = values[i];
              }
              ret2.length = j;
              this._resolve(ret2);
            };
            MappingPromiseArray.prototype.preservedValues = function() {
              return this._preservedValues;
            };
            function map(promises, fn, options, _filter) {
              if (typeof fn !== "function") {
                return apiRejection("expecting a function but got " + util.classString(fn));
              }
              var limit = 0;
              if (options !== void 0) {
                if (typeof options === "object" && options !== null) {
                  if (typeof options.concurrency !== "number") {
                    return Promise3.reject(
                      new TypeError("'concurrency' must be a number but it is " + util.classString(options.concurrency))
                    );
                  }
                  limit = options.concurrency;
                } else {
                  return Promise3.reject(new TypeError(
                    "options argument must be an object but it is " + util.classString(options)
                  ));
                }
              }
              limit = typeof limit === "number" && isFinite(limit) && limit >= 1 ? limit : 0;
              return new MappingPromiseArray(promises, fn, limit, _filter).promise();
            }
            Promise3.prototype.map = function(fn, options) {
              return map(this, fn, options, null);
            };
            Promise3.map = function(promises, fn, options, _filter) {
              return map(promises, fn, options, _filter);
            };
          };
        }, { "./util": 36 }], 19: [function(_dereq_2, module2, exports2) {
          "use strict";
          module2.exports = function(Promise3, INTERNAL, tryConvertToPromise, apiRejection, debug) {
            var util = _dereq_2("./util");
            var tryCatch2 = util.tryCatch;
            Promise3.method = function(fn) {
              if (typeof fn !== "function") {
                throw new Promise3.TypeError("expecting a function but got " + util.classString(fn));
              }
              return function() {
                var ret2 = new Promise3(INTERNAL);
                ret2._captureStackTrace();
                ret2._pushContext();
                var value = tryCatch2(fn).apply(this, arguments);
                var promiseCreated = ret2._popContext();
                debug.checkForgottenReturns(
                  value,
                  promiseCreated,
                  "Promise.method",
                  ret2
                );
                ret2._resolveFromSyncValue(value);
                return ret2;
              };
            };
            Promise3.attempt = Promise3["try"] = function(fn) {
              if (typeof fn !== "function") {
                return apiRejection("expecting a function but got " + util.classString(fn));
              }
              var ret2 = new Promise3(INTERNAL);
              ret2._captureStackTrace();
              ret2._pushContext();
              var value;
              if (arguments.length > 1) {
                debug.deprecated("calling Promise.try with more than 1 argument");
                var arg = arguments[1];
                var ctx = arguments[2];
                value = util.isArray(arg) ? tryCatch2(fn).apply(ctx, arg) : tryCatch2(fn).call(ctx, arg);
              } else {
                value = tryCatch2(fn)();
              }
              var promiseCreated = ret2._popContext();
              debug.checkForgottenReturns(
                value,
                promiseCreated,
                "Promise.try",
                ret2
              );
              ret2._resolveFromSyncValue(value);
              return ret2;
            };
            Promise3.prototype._resolveFromSyncValue = function(value) {
              if (value === util.errorObj) {
                this._rejectCallback(value.e, false);
              } else {
                this._resolveCallback(value, true);
              }
            };
          };
        }, { "./util": 36 }], 20: [function(_dereq_2, module2, exports2) {
          "use strict";
          var util = _dereq_2("./util");
          var maybeWrapAsError2 = util.maybeWrapAsError;
          var errors = _dereq_2("./errors");
          var OperationalError = errors.OperationalError;
          var es52 = _dereq_2("./es5");
          function isUntypedError(obj2) {
            return obj2 instanceof Error && es52.getPrototypeOf(obj2) === Error.prototype;
          }
          var rErrorKey = /^(?:name|message|stack|cause)$/;
          function wrapAsOperationalError(obj2) {
            var ret2;
            if (isUntypedError(obj2)) {
              ret2 = new OperationalError(obj2);
              ret2.name = obj2.name;
              ret2.message = obj2.message;
              ret2.stack = obj2.stack;
              var keys = es52.keys(obj2);
              for (var i = 0; i < keys.length; ++i) {
                var key = keys[i];
                if (!rErrorKey.test(key)) {
                  ret2[key] = obj2[key];
                }
              }
              return ret2;
            }
            util.markAsOriginatingFromRejection(obj2);
            return obj2;
          }
          function nodebackForPromise(promise, multiArgs) {
            return function(err2, value) {
              if (promise === null) return;
              if (err2) {
                var wrapped = wrapAsOperationalError(maybeWrapAsError2(err2));
                promise._attachExtraTrace(wrapped);
                promise._reject(wrapped);
              } else if (!multiArgs) {
                promise._fulfill(value);
              } else {
                var args = [].slice.call(arguments, 1);
                ;
                promise._fulfill(args);
              }
              promise = null;
            };
          }
          module2.exports = nodebackForPromise;
        }, { "./errors": 12, "./es5": 13, "./util": 36 }], 21: [function(_dereq_2, module2, exports2) {
          "use strict";
          module2.exports = function(Promise3) {
            var util = _dereq_2("./util");
            var async = Promise3._async;
            var tryCatch2 = util.tryCatch;
            var errorObj2 = util.errorObj;
            function spreadAdapter(val, nodeback) {
              var promise = this;
              if (!util.isArray(val)) return successAdapter.call(promise, val, nodeback);
              var ret2 = tryCatch2(nodeback).apply(promise._boundValue(), [null].concat(val));
              if (ret2 === errorObj2) {
                async.throwLater(ret2.e);
              }
            }
            function successAdapter(val, nodeback) {
              var promise = this;
              var receiver2 = promise._boundValue();
              var ret2 = val === void 0 ? tryCatch2(nodeback).call(receiver2, null) : tryCatch2(nodeback).call(receiver2, null, val);
              if (ret2 === errorObj2) {
                async.throwLater(ret2.e);
              }
            }
            function errorAdapter(reason, nodeback) {
              var promise = this;
              if (!reason) {
                var newReason = new Error(reason + "");
                newReason.cause = reason;
                reason = newReason;
              }
              var ret2 = tryCatch2(nodeback).call(promise._boundValue(), reason);
              if (ret2 === errorObj2) {
                async.throwLater(ret2.e);
              }
            }
            Promise3.prototype.asCallback = Promise3.prototype.nodeify = function(nodeback, options) {
              if (typeof nodeback == "function") {
                var adapter = successAdapter;
                if (options !== void 0 && Object(options).spread) {
                  adapter = spreadAdapter;
                }
                this._then(
                  adapter,
                  errorAdapter,
                  void 0,
                  this,
                  nodeback
                );
              }
              return this;
            };
          };
        }, { "./util": 36 }], 22: [function(_dereq_2, module2, exports2) {
          "use strict";
          module2.exports = function() {
            var makeSelfResolutionError = function() {
              return new TypeError2("circular promise resolution chain\n\n    See http://goo.gl/MqrFmX\n");
            };
            var reflectHandler2 = function() {
              return new Promise3.PromiseInspection(this._target());
            };
            var apiRejection = function(msg) {
              return Promise3.reject(new TypeError2(msg));
            };
            function Proxyable() {
            }
            var UNDEFINED_BINDING = {};
            var util = _dereq_2("./util");
            util.setReflectHandler(reflectHandler2);
            var getDomain = function() {
              var domain = process.domain;
              if (domain === void 0) {
                return null;
              }
              return domain;
            };
            var getContextDefault = function() {
              return null;
            };
            var getContextDomain = function() {
              return {
                domain: getDomain(),
                async: null
              };
            };
            var AsyncResource = util.isNode && util.nodeSupportsAsyncResource ? _dereq_2("async_hooks").AsyncResource : null;
            var getContextAsyncHooks = function() {
              return {
                domain: getDomain(),
                async: new AsyncResource("Bluebird::Promise")
              };
            };
            var getContext = util.isNode ? getContextDomain : getContextDefault;
            util.notEnumerableProp(Promise3, "_getContext", getContext);
            var enableAsyncHooks = function() {
              getContext = getContextAsyncHooks;
              util.notEnumerableProp(Promise3, "_getContext", getContextAsyncHooks);
            };
            var disableAsyncHooks = function() {
              getContext = getContextDomain;
              util.notEnumerableProp(Promise3, "_getContext", getContextDomain);
            };
            var es52 = _dereq_2("./es5");
            var Async = _dereq_2("./async");
            var async = new Async();
            es52.defineProperty(Promise3, "_async", { value: async });
            var errors = _dereq_2("./errors");
            var TypeError2 = Promise3.TypeError = errors.TypeError;
            Promise3.RangeError = errors.RangeError;
            var CancellationError = Promise3.CancellationError = errors.CancellationError;
            Promise3.TimeoutError = errors.TimeoutError;
            Promise3.OperationalError = errors.OperationalError;
            Promise3.RejectionError = errors.OperationalError;
            Promise3.AggregateError = errors.AggregateError;
            var INTERNAL = function() {
            };
            var APPLY = {};
            var NEXT_FILTER = {};
            var tryConvertToPromise = _dereq_2("./thenables")(Promise3, INTERNAL);
            var PromiseArray = _dereq_2("./promise_array")(
              Promise3,
              INTERNAL,
              tryConvertToPromise,
              apiRejection,
              Proxyable
            );
            var Context = _dereq_2("./context")(Promise3);
            var createContext = Context.create;
            var debug = _dereq_2("./debuggability")(
              Promise3,
              Context,
              enableAsyncHooks,
              disableAsyncHooks
            );
            var CapturedTrace = debug.CapturedTrace;
            var PassThroughHandlerContext = _dereq_2("./finally")(Promise3, tryConvertToPromise, NEXT_FILTER);
            var catchFilter = _dereq_2("./catch_filter")(NEXT_FILTER);
            var nodebackForPromise = _dereq_2("./nodeback");
            var errorObj2 = util.errorObj;
            var tryCatch2 = util.tryCatch;
            function check(self2, executor) {
              if (self2 == null || self2.constructor !== Promise3) {
                throw new TypeError2("the promise constructor cannot be invoked directly\n\n    See http://goo.gl/MqrFmX\n");
              }
              if (typeof executor !== "function") {
                throw new TypeError2("expecting a function but got " + util.classString(executor));
              }
            }
            function Promise3(executor) {
              if (executor !== INTERNAL) {
                check(this, executor);
              }
              this._bitField = 0;
              this._fulfillmentHandler0 = void 0;
              this._rejectionHandler0 = void 0;
              this._promise0 = void 0;
              this._receiver0 = void 0;
              this._resolveFromExecutor(executor);
              this._promiseCreated();
              this._fireEvent("promiseCreated", this);
            }
            Promise3.prototype.toString = function() {
              return "[object Promise]";
            };
            Promise3.prototype.caught = Promise3.prototype["catch"] = function(fn) {
              var len = arguments.length;
              if (len > 1) {
                var catchInstances = new Array(len - 1), j = 0, i;
                for (i = 0; i < len - 1; ++i) {
                  var item = arguments[i];
                  if (util.isObject(item)) {
                    catchInstances[j++] = item;
                  } else {
                    return apiRejection("Catch statement predicate: expecting an object but got " + util.classString(item));
                  }
                }
                catchInstances.length = j;
                fn = arguments[i];
                if (typeof fn !== "function") {
                  throw new TypeError2("The last argument to .catch() must be a function, got " + util.toString(fn));
                }
                return this.then(void 0, catchFilter(catchInstances, fn, this));
              }
              return this.then(void 0, fn);
            };
            Promise3.prototype.reflect = function() {
              return this._then(
                reflectHandler2,
                reflectHandler2,
                void 0,
                this,
                void 0
              );
            };
            Promise3.prototype.then = function(didFulfill, didReject) {
              if (debug.warnings() && arguments.length > 0 && typeof didFulfill !== "function" && typeof didReject !== "function") {
                var msg = ".then() only accepts functions but was passed: " + util.classString(didFulfill);
                if (arguments.length > 1) {
                  msg += ", " + util.classString(didReject);
                }
                this._warn(msg);
              }
              return this._then(didFulfill, didReject, void 0, void 0, void 0);
            };
            Promise3.prototype.done = function(didFulfill, didReject) {
              var promise = this._then(didFulfill, didReject, void 0, void 0, void 0);
              promise._setIsFinal();
            };
            Promise3.prototype.spread = function(fn) {
              if (typeof fn !== "function") {
                return apiRejection("expecting a function but got " + util.classString(fn));
              }
              return this.all()._then(fn, void 0, void 0, APPLY, void 0);
            };
            Promise3.prototype.toJSON = function() {
              var ret2 = {
                isFulfilled: false,
                isRejected: false,
                fulfillmentValue: void 0,
                rejectionReason: void 0
              };
              if (this.isFulfilled()) {
                ret2.fulfillmentValue = this.value();
                ret2.isFulfilled = true;
              } else if (this.isRejected()) {
                ret2.rejectionReason = this.reason();
                ret2.isRejected = true;
              }
              return ret2;
            };
            Promise3.prototype.all = function() {
              if (arguments.length > 0) {
                this._warn(".all() was passed arguments but it does not take any");
              }
              return new PromiseArray(this).promise();
            };
            Promise3.prototype.error = function(fn) {
              return this.caught(util.originatesFromRejection, fn);
            };
            Promise3.getNewLibraryCopy = module2.exports;
            Promise3.is = function(val) {
              return val instanceof Promise3;
            };
            Promise3.fromNode = Promise3.fromCallback = function(fn) {
              var ret2 = new Promise3(INTERNAL);
              ret2._captureStackTrace();
              var multiArgs = arguments.length > 1 ? !!Object(arguments[1]).multiArgs : false;
              var result = tryCatch2(fn)(nodebackForPromise(ret2, multiArgs));
              if (result === errorObj2) {
                ret2._rejectCallback(result.e, true);
              }
              if (!ret2._isFateSealed()) ret2._setAsyncGuaranteed();
              return ret2;
            };
            Promise3.all = function(promises) {
              return new PromiseArray(promises).promise();
            };
            Promise3.cast = function(obj2) {
              var ret2 = tryConvertToPromise(obj2);
              if (!(ret2 instanceof Promise3)) {
                ret2 = new Promise3(INTERNAL);
                ret2._captureStackTrace();
                ret2._setFulfilled();
                ret2._rejectionHandler0 = obj2;
              }
              return ret2;
            };
            Promise3.resolve = Promise3.fulfilled = Promise3.cast;
            Promise3.reject = Promise3.rejected = function(reason) {
              var ret2 = new Promise3(INTERNAL);
              ret2._captureStackTrace();
              ret2._rejectCallback(reason, true);
              return ret2;
            };
            Promise3.setScheduler = function(fn) {
              if (typeof fn !== "function") {
                throw new TypeError2("expecting a function but got " + util.classString(fn));
              }
              return async.setScheduler(fn);
            };
            Promise3.prototype._then = function(didFulfill, didReject, _, receiver2, internalData) {
              var haveInternalData = internalData !== void 0;
              var promise = haveInternalData ? internalData : new Promise3(INTERNAL);
              var target = this._target();
              var bitField = target._bitField;
              if (!haveInternalData) {
                promise._propagateFrom(this, 3);
                promise._captureStackTrace();
                if (receiver2 === void 0 && (this._bitField & 2097152) !== 0) {
                  if (!((bitField & 50397184) === 0)) {
                    receiver2 = this._boundValue();
                  } else {
                    receiver2 = target === this ? void 0 : this._boundTo;
                  }
                }
                this._fireEvent("promiseChained", this, promise);
              }
              var context = getContext();
              if (!((bitField & 50397184) === 0)) {
                var handler, value, settler = target._settlePromiseCtx;
                if ((bitField & 33554432) !== 0) {
                  value = target._rejectionHandler0;
                  handler = didFulfill;
                } else if ((bitField & 16777216) !== 0) {
                  value = target._fulfillmentHandler0;
                  handler = didReject;
                  target._unsetRejectionIsUnhandled();
                } else {
                  settler = target._settlePromiseLateCancellationObserver;
                  value = new CancellationError("late cancellation observer");
                  target._attachExtraTrace(value);
                  handler = didReject;
                }
                async.invoke(settler, target, {
                  handler: util.contextBind(context, handler),
                  promise,
                  receiver: receiver2,
                  value
                });
              } else {
                target._addCallbacks(
                  didFulfill,
                  didReject,
                  promise,
                  receiver2,
                  context
                );
              }
              return promise;
            };
            Promise3.prototype._length = function() {
              return this._bitField & 65535;
            };
            Promise3.prototype._isFateSealed = function() {
              return (this._bitField & 117506048) !== 0;
            };
            Promise3.prototype._isFollowing = function() {
              return (this._bitField & 67108864) === 67108864;
            };
            Promise3.prototype._setLength = function(len) {
              this._bitField = this._bitField & -65536 | len & 65535;
            };
            Promise3.prototype._setFulfilled = function() {
              this._bitField = this._bitField | 33554432;
              this._fireEvent("promiseFulfilled", this);
            };
            Promise3.prototype._setRejected = function() {
              this._bitField = this._bitField | 16777216;
              this._fireEvent("promiseRejected", this);
            };
            Promise3.prototype._setFollowing = function() {
              this._bitField = this._bitField | 67108864;
              this._fireEvent("promiseResolved", this);
            };
            Promise3.prototype._setIsFinal = function() {
              this._bitField = this._bitField | 4194304;
            };
            Promise3.prototype._isFinal = function() {
              return (this._bitField & 4194304) > 0;
            };
            Promise3.prototype._unsetCancelled = function() {
              this._bitField = this._bitField & ~65536;
            };
            Promise3.prototype._setCancelled = function() {
              this._bitField = this._bitField | 65536;
              this._fireEvent("promiseCancelled", this);
            };
            Promise3.prototype._setWillBeCancelled = function() {
              this._bitField = this._bitField | 8388608;
            };
            Promise3.prototype._setAsyncGuaranteed = function() {
              if (async.hasCustomScheduler()) return;
              var bitField = this._bitField;
              this._bitField = bitField | (bitField & 536870912) >> 2 ^ 134217728;
            };
            Promise3.prototype._setNoAsyncGuarantee = function() {
              this._bitField = (this._bitField | 536870912) & ~134217728;
            };
            Promise3.prototype._receiverAt = function(index) {
              var ret2 = index === 0 ? this._receiver0 : this[index * 4 - 4 + 3];
              if (ret2 === UNDEFINED_BINDING) {
                return void 0;
              } else if (ret2 === void 0 && this._isBound()) {
                return this._boundValue();
              }
              return ret2;
            };
            Promise3.prototype._promiseAt = function(index) {
              return this[index * 4 - 4 + 2];
            };
            Promise3.prototype._fulfillmentHandlerAt = function(index) {
              return this[index * 4 - 4 + 0];
            };
            Promise3.prototype._rejectionHandlerAt = function(index) {
              return this[index * 4 - 4 + 1];
            };
            Promise3.prototype._boundValue = function() {
            };
            Promise3.prototype._migrateCallback0 = function(follower) {
              var bitField = follower._bitField;
              var fulfill = follower._fulfillmentHandler0;
              var reject2 = follower._rejectionHandler0;
              var promise = follower._promise0;
              var receiver2 = follower._receiverAt(0);
              if (receiver2 === void 0) receiver2 = UNDEFINED_BINDING;
              this._addCallbacks(fulfill, reject2, promise, receiver2, null);
            };
            Promise3.prototype._migrateCallbackAt = function(follower, index) {
              var fulfill = follower._fulfillmentHandlerAt(index);
              var reject2 = follower._rejectionHandlerAt(index);
              var promise = follower._promiseAt(index);
              var receiver2 = follower._receiverAt(index);
              if (receiver2 === void 0) receiver2 = UNDEFINED_BINDING;
              this._addCallbacks(fulfill, reject2, promise, receiver2, null);
            };
            Promise3.prototype._addCallbacks = function(fulfill, reject2, promise, receiver2, context) {
              var index = this._length();
              if (index >= 65535 - 4) {
                index = 0;
                this._setLength(0);
              }
              if (index === 0) {
                this._promise0 = promise;
                this._receiver0 = receiver2;
                if (typeof fulfill === "function") {
                  this._fulfillmentHandler0 = util.contextBind(context, fulfill);
                }
                if (typeof reject2 === "function") {
                  this._rejectionHandler0 = util.contextBind(context, reject2);
                }
              } else {
                var base = index * 4 - 4;
                this[base + 2] = promise;
                this[base + 3] = receiver2;
                if (typeof fulfill === "function") {
                  this[base + 0] = util.contextBind(context, fulfill);
                }
                if (typeof reject2 === "function") {
                  this[base + 1] = util.contextBind(context, reject2);
                }
              }
              this._setLength(index + 1);
              return index;
            };
            Promise3.prototype._proxy = function(proxyable, arg) {
              this._addCallbacks(void 0, void 0, arg, proxyable, null);
            };
            Promise3.prototype._resolveCallback = function(value, shouldBind) {
              if ((this._bitField & 117506048) !== 0) return;
              if (value === this)
                return this._rejectCallback(makeSelfResolutionError(), false);
              var maybePromise = tryConvertToPromise(value, this);
              if (!(maybePromise instanceof Promise3)) return this._fulfill(value);
              if (shouldBind) this._propagateFrom(maybePromise, 2);
              var promise = maybePromise._target();
              if (promise === this) {
                this._reject(makeSelfResolutionError());
                return;
              }
              var bitField = promise._bitField;
              if ((bitField & 50397184) === 0) {
                var len = this._length();
                if (len > 0) promise._migrateCallback0(this);
                for (var i = 1; i < len; ++i) {
                  promise._migrateCallbackAt(this, i);
                }
                this._setFollowing();
                this._setLength(0);
                this._setFollowee(maybePromise);
              } else if ((bitField & 33554432) !== 0) {
                this._fulfill(promise._value());
              } else if ((bitField & 16777216) !== 0) {
                this._reject(promise._reason());
              } else {
                var reason = new CancellationError("late cancellation observer");
                promise._attachExtraTrace(reason);
                this._reject(reason);
              }
            };
            Promise3.prototype._rejectCallback = function(reason, synchronous, ignoreNonErrorWarnings) {
              var trace = util.ensureErrorObject(reason);
              var hasStack = trace === reason;
              if (!hasStack && !ignoreNonErrorWarnings && debug.warnings()) {
                var message = "a promise was rejected with a non-error: " + util.classString(reason);
                this._warn(message, true);
              }
              this._attachExtraTrace(trace, synchronous ? hasStack : false);
              this._reject(reason);
            };
            Promise3.prototype._resolveFromExecutor = function(executor) {
              if (executor === INTERNAL) return;
              var promise = this;
              this._captureStackTrace();
              this._pushContext();
              var synchronous = true;
              var r = this._execute(executor, function(value) {
                promise._resolveCallback(value);
              }, function(reason) {
                promise._rejectCallback(reason, synchronous);
              });
              synchronous = false;
              this._popContext();
              if (r !== void 0) {
                promise._rejectCallback(r, true);
              }
            };
            Promise3.prototype._settlePromiseFromHandler = function(handler, receiver2, value, promise) {
              var bitField = promise._bitField;
              if ((bitField & 65536) !== 0) return;
              promise._pushContext();
              var x;
              if (receiver2 === APPLY) {
                if (!value || typeof value.length !== "number") {
                  x = errorObj2;
                  x.e = new TypeError2("cannot .spread() a non-array: " + util.classString(value));
                } else {
                  x = tryCatch2(handler).apply(this._boundValue(), value);
                }
              } else {
                x = tryCatch2(handler).call(receiver2, value);
              }
              var promiseCreated = promise._popContext();
              bitField = promise._bitField;
              if ((bitField & 65536) !== 0) return;
              if (x === NEXT_FILTER) {
                promise._reject(value);
              } else if (x === errorObj2) {
                promise._rejectCallback(x.e, false);
              } else {
                debug.checkForgottenReturns(x, promiseCreated, "", promise, this);
                promise._resolveCallback(x);
              }
            };
            Promise3.prototype._target = function() {
              var ret2 = this;
              while (ret2._isFollowing()) ret2 = ret2._followee();
              return ret2;
            };
            Promise3.prototype._followee = function() {
              return this._rejectionHandler0;
            };
            Promise3.prototype._setFollowee = function(promise) {
              this._rejectionHandler0 = promise;
            };
            Promise3.prototype._settlePromise = function(promise, handler, receiver2, value) {
              var isPromise = promise instanceof Promise3;
              var bitField = this._bitField;
              var asyncGuaranteed = (bitField & 134217728) !== 0;
              if ((bitField & 65536) !== 0) {
                if (isPromise) promise._invokeInternalOnCancel();
                if (receiver2 instanceof PassThroughHandlerContext && receiver2.isFinallyHandler()) {
                  receiver2.cancelPromise = promise;
                  if (tryCatch2(handler).call(receiver2, value) === errorObj2) {
                    promise._reject(errorObj2.e);
                  }
                } else if (handler === reflectHandler2) {
                  promise._fulfill(reflectHandler2.call(receiver2));
                } else if (receiver2 instanceof Proxyable) {
                  receiver2._promiseCancelled(promise);
                } else if (isPromise || promise instanceof PromiseArray) {
                  promise._cancel();
                } else {
                  receiver2.cancel();
                }
              } else if (typeof handler === "function") {
                if (!isPromise) {
                  handler.call(receiver2, value, promise);
                } else {
                  if (asyncGuaranteed) promise._setAsyncGuaranteed();
                  this._settlePromiseFromHandler(handler, receiver2, value, promise);
                }
              } else if (receiver2 instanceof Proxyable) {
                if (!receiver2._isResolved()) {
                  if ((bitField & 33554432) !== 0) {
                    receiver2._promiseFulfilled(value, promise);
                  } else {
                    receiver2._promiseRejected(value, promise);
                  }
                }
              } else if (isPromise) {
                if (asyncGuaranteed) promise._setAsyncGuaranteed();
                if ((bitField & 33554432) !== 0) {
                  promise._fulfill(value);
                } else {
                  promise._reject(value);
                }
              }
            };
            Promise3.prototype._settlePromiseLateCancellationObserver = function(ctx) {
              var handler = ctx.handler;
              var promise = ctx.promise;
              var receiver2 = ctx.receiver;
              var value = ctx.value;
              if (typeof handler === "function") {
                if (!(promise instanceof Promise3)) {
                  handler.call(receiver2, value, promise);
                } else {
                  this._settlePromiseFromHandler(handler, receiver2, value, promise);
                }
              } else if (promise instanceof Promise3) {
                promise._reject(value);
              }
            };
            Promise3.prototype._settlePromiseCtx = function(ctx) {
              this._settlePromise(ctx.promise, ctx.handler, ctx.receiver, ctx.value);
            };
            Promise3.prototype._settlePromise0 = function(handler, value, bitField) {
              var promise = this._promise0;
              var receiver2 = this._receiverAt(0);
              this._promise0 = void 0;
              this._receiver0 = void 0;
              this._settlePromise(promise, handler, receiver2, value);
            };
            Promise3.prototype._clearCallbackDataAtIndex = function(index) {
              var base = index * 4 - 4;
              this[base + 2] = this[base + 3] = this[base + 0] = this[base + 1] = void 0;
            };
            Promise3.prototype._fulfill = function(value) {
              var bitField = this._bitField;
              if ((bitField & 117506048) >>> 16) return;
              if (value === this) {
                var err2 = makeSelfResolutionError();
                this._attachExtraTrace(err2);
                return this._reject(err2);
              }
              this._setFulfilled();
              this._rejectionHandler0 = value;
              if ((bitField & 65535) > 0) {
                if ((bitField & 134217728) !== 0) {
                  this._settlePromises();
                } else {
                  async.settlePromises(this);
                }
                this._dereferenceTrace();
              }
            };
            Promise3.prototype._reject = function(reason) {
              var bitField = this._bitField;
              if ((bitField & 117506048) >>> 16) return;
              this._setRejected();
              this._fulfillmentHandler0 = reason;
              if (this._isFinal()) {
                return async.fatalError(reason, util.isNode);
              }
              if ((bitField & 65535) > 0) {
                async.settlePromises(this);
              } else {
                this._ensurePossibleRejectionHandled();
              }
            };
            Promise3.prototype._fulfillPromises = function(len, value) {
              for (var i = 1; i < len; i++) {
                var handler = this._fulfillmentHandlerAt(i);
                var promise = this._promiseAt(i);
                var receiver2 = this._receiverAt(i);
                this._clearCallbackDataAtIndex(i);
                this._settlePromise(promise, handler, receiver2, value);
              }
            };
            Promise3.prototype._rejectPromises = function(len, reason) {
              for (var i = 1; i < len; i++) {
                var handler = this._rejectionHandlerAt(i);
                var promise = this._promiseAt(i);
                var receiver2 = this._receiverAt(i);
                this._clearCallbackDataAtIndex(i);
                this._settlePromise(promise, handler, receiver2, reason);
              }
            };
            Promise3.prototype._settlePromises = function() {
              var bitField = this._bitField;
              var len = bitField & 65535;
              if (len > 0) {
                if ((bitField & 16842752) !== 0) {
                  var reason = this._fulfillmentHandler0;
                  this._settlePromise0(this._rejectionHandler0, reason, bitField);
                  this._rejectPromises(len, reason);
                } else {
                  var value = this._rejectionHandler0;
                  this._settlePromise0(this._fulfillmentHandler0, value, bitField);
                  this._fulfillPromises(len, value);
                }
                this._setLength(0);
              }
              this._clearCancellationData();
            };
            Promise3.prototype._settledValue = function() {
              var bitField = this._bitField;
              if ((bitField & 33554432) !== 0) {
                return this._rejectionHandler0;
              } else if ((bitField & 16777216) !== 0) {
                return this._fulfillmentHandler0;
              }
            };
            if (typeof Symbol !== "undefined" && Symbol.toStringTag) {
              es52.defineProperty(Promise3.prototype, Symbol.toStringTag, {
                get: function() {
                  return "Object";
                }
              });
            }
            function deferResolve(v) {
              this.promise._resolveCallback(v);
            }
            function deferReject(v) {
              this.promise._rejectCallback(v, false);
            }
            Promise3.defer = Promise3.pending = function() {
              debug.deprecated("Promise.defer", "new Promise");
              var promise = new Promise3(INTERNAL);
              return {
                promise,
                resolve: deferResolve,
                reject: deferReject
              };
            };
            util.notEnumerableProp(
              Promise3,
              "_makeSelfResolutionError",
              makeSelfResolutionError
            );
            _dereq_2("./method")(
              Promise3,
              INTERNAL,
              tryConvertToPromise,
              apiRejection,
              debug
            );
            _dereq_2("./bind")(Promise3, INTERNAL, tryConvertToPromise, debug);
            _dereq_2("./cancel")(Promise3, PromiseArray, apiRejection, debug);
            _dereq_2("./direct_resolve")(Promise3);
            _dereq_2("./synchronous_inspection")(Promise3);
            _dereq_2("./join")(
              Promise3,
              PromiseArray,
              tryConvertToPromise,
              INTERNAL,
              async
            );
            Promise3.Promise = Promise3;
            Promise3.version = "3.7.2";
            _dereq_2("./call_get.js")(Promise3);
            _dereq_2("./generators.js")(Promise3, apiRejection, INTERNAL, tryConvertToPromise, Proxyable, debug);
            _dereq_2("./map.js")(Promise3, PromiseArray, apiRejection, tryConvertToPromise, INTERNAL, debug);
            _dereq_2("./nodeify.js")(Promise3);
            _dereq_2("./promisify.js")(Promise3, INTERNAL);
            _dereq_2("./props.js")(Promise3, PromiseArray, tryConvertToPromise, apiRejection);
            _dereq_2("./race.js")(Promise3, INTERNAL, tryConvertToPromise, apiRejection);
            _dereq_2("./reduce.js")(Promise3, PromiseArray, apiRejection, tryConvertToPromise, INTERNAL, debug);
            _dereq_2("./settle.js")(Promise3, PromiseArray, debug);
            _dereq_2("./some.js")(Promise3, PromiseArray, apiRejection);
            _dereq_2("./timers.js")(Promise3, INTERNAL, debug);
            _dereq_2("./using.js")(Promise3, apiRejection, tryConvertToPromise, createContext, INTERNAL, debug);
            _dereq_2("./any.js")(Promise3);
            _dereq_2("./each.js")(Promise3, INTERNAL);
            _dereq_2("./filter.js")(Promise3, INTERNAL);
            util.toFastProperties(Promise3);
            util.toFastProperties(Promise3.prototype);
            function fillTypes(value) {
              var p = new Promise3(INTERNAL);
              p._fulfillmentHandler0 = value;
              p._rejectionHandler0 = value;
              p._promise0 = value;
              p._receiver0 = value;
            }
            fillTypes({ a: 1 });
            fillTypes({ b: 2 });
            fillTypes({ c: 3 });
            fillTypes(1);
            fillTypes(function() {
            });
            fillTypes(void 0);
            fillTypes(false);
            fillTypes(new Promise3(INTERNAL));
            debug.setBounds(Async.firstLineError, util.lastLineError);
            return Promise3;
          };
        }, { "./any.js": 1, "./async": 2, "./bind": 3, "./call_get.js": 5, "./cancel": 6, "./catch_filter": 7, "./context": 8, "./debuggability": 9, "./direct_resolve": 10, "./each.js": 11, "./errors": 12, "./es5": 13, "./filter.js": 14, "./finally": 15, "./generators.js": 16, "./join": 17, "./map.js": 18, "./method": 19, "./nodeback": 20, "./nodeify.js": 21, "./promise_array": 23, "./promisify.js": 24, "./props.js": 25, "./race.js": 27, "./reduce.js": 28, "./settle.js": 30, "./some.js": 31, "./synchronous_inspection": 32, "./thenables": 33, "./timers.js": 34, "./using.js": 35, "./util": 36, "async_hooks": void 0 }], 23: [function(_dereq_2, module2, exports2) {
          "use strict";
          module2.exports = function(Promise3, INTERNAL, tryConvertToPromise, apiRejection, Proxyable) {
            var util = _dereq_2("./util");
            var isArray = util.isArray;
            function toResolutionValue(val) {
              switch (val) {
                case -2:
                  return [];
                case -3:
                  return {};
                case -6:
                  return /* @__PURE__ */ new Map();
              }
            }
            function PromiseArray(values) {
              var promise = this._promise = new Promise3(INTERNAL);
              if (values instanceof Promise3) {
                promise._propagateFrom(values, 3);
                values.suppressUnhandledRejections();
              }
              promise._setOnCancel(this);
              this._values = values;
              this._length = 0;
              this._totalResolved = 0;
              this._init(void 0, -2);
            }
            util.inherits(PromiseArray, Proxyable);
            PromiseArray.prototype.length = function() {
              return this._length;
            };
            PromiseArray.prototype.promise = function() {
              return this._promise;
            };
            PromiseArray.prototype._init = function init(_, resolveValueIfEmpty) {
              var values = tryConvertToPromise(this._values, this._promise);
              if (values instanceof Promise3) {
                values = values._target();
                var bitField = values._bitField;
                ;
                this._values = values;
                if ((bitField & 50397184) === 0) {
                  this._promise._setAsyncGuaranteed();
                  return values._then(
                    init,
                    this._reject,
                    void 0,
                    this,
                    resolveValueIfEmpty
                  );
                } else if ((bitField & 33554432) !== 0) {
                  values = values._value();
                } else if ((bitField & 16777216) !== 0) {
                  return this._reject(values._reason());
                } else {
                  return this._cancel();
                }
              }
              values = util.asArray(values);
              if (values === null) {
                var err2 = apiRejection(
                  "expecting an array or an iterable object but got " + util.classString(values)
                ).reason();
                this._promise._rejectCallback(err2, false);
                return;
              }
              if (values.length === 0) {
                if (resolveValueIfEmpty === -5) {
                  this._resolveEmptyArray();
                } else {
                  this._resolve(toResolutionValue(resolveValueIfEmpty));
                }
                return;
              }
              this._iterate(values);
            };
            PromiseArray.prototype._iterate = function(values) {
              var len = this.getActualLength(values.length);
              this._length = len;
              this._values = this.shouldCopyValues() ? new Array(len) : this._values;
              var result = this._promise;
              var isResolved = false;
              var bitField = null;
              for (var i = 0; i < len; ++i) {
                var maybePromise = tryConvertToPromise(values[i], result);
                if (maybePromise instanceof Promise3) {
                  maybePromise = maybePromise._target();
                  bitField = maybePromise._bitField;
                } else {
                  bitField = null;
                }
                if (isResolved) {
                  if (bitField !== null) {
                    maybePromise.suppressUnhandledRejections();
                  }
                } else if (bitField !== null) {
                  if ((bitField & 50397184) === 0) {
                    maybePromise._proxy(this, i);
                    this._values[i] = maybePromise;
                  } else if ((bitField & 33554432) !== 0) {
                    isResolved = this._promiseFulfilled(maybePromise._value(), i);
                  } else if ((bitField & 16777216) !== 0) {
                    isResolved = this._promiseRejected(maybePromise._reason(), i);
                  } else {
                    isResolved = this._promiseCancelled(i);
                  }
                } else {
                  isResolved = this._promiseFulfilled(maybePromise, i);
                }
              }
              if (!isResolved) result._setAsyncGuaranteed();
            };
            PromiseArray.prototype._isResolved = function() {
              return this._values === null;
            };
            PromiseArray.prototype._resolve = function(value) {
              this._values = null;
              this._promise._fulfill(value);
            };
            PromiseArray.prototype._cancel = function() {
              if (this._isResolved() || !this._promise._isCancellable()) return;
              this._values = null;
              this._promise._cancel();
            };
            PromiseArray.prototype._reject = function(reason) {
              this._values = null;
              this._promise._rejectCallback(reason, false);
            };
            PromiseArray.prototype._promiseFulfilled = function(value, index) {
              this._values[index] = value;
              var totalResolved = ++this._totalResolved;
              if (totalResolved >= this._length) {
                this._resolve(this._values);
                return true;
              }
              return false;
            };
            PromiseArray.prototype._promiseCancelled = function() {
              this._cancel();
              return true;
            };
            PromiseArray.prototype._promiseRejected = function(reason) {
              this._totalResolved++;
              this._reject(reason);
              return true;
            };
            PromiseArray.prototype._resultCancelled = function() {
              if (this._isResolved()) return;
              var values = this._values;
              this._cancel();
              if (values instanceof Promise3) {
                values.cancel();
              } else {
                for (var i = 0; i < values.length; ++i) {
                  if (values[i] instanceof Promise3) {
                    values[i].cancel();
                  }
                }
              }
            };
            PromiseArray.prototype.shouldCopyValues = function() {
              return true;
            };
            PromiseArray.prototype.getActualLength = function(len) {
              return len;
            };
            return PromiseArray;
          };
        }, { "./util": 36 }], 24: [function(_dereq_2, module2, exports2) {
          "use strict";
          module2.exports = function(Promise3, INTERNAL) {
            var THIS = {};
            var util = _dereq_2("./util");
            var nodebackForPromise = _dereq_2("./nodeback");
            var withAppended2 = util.withAppended;
            var maybeWrapAsError2 = util.maybeWrapAsError;
            var canEvaluate2 = util.canEvaluate;
            var TypeError2 = _dereq_2("./errors").TypeError;
            var defaultSuffix = "Async";
            var defaultPromisified = { __isPromisified__: true };
            var noCopyProps = [
              "arity",
              "length",
              "name",
              "arguments",
              "caller",
              "callee",
              "prototype",
              "__isPromisified__"
            ];
            var noCopyPropsPattern = new RegExp("^(?:" + noCopyProps.join("|") + ")$");
            var defaultFilter = function(name) {
              return util.isIdentifier(name) && name.charAt(0) !== "_" && name !== "constructor";
            };
            function propsFilter(key) {
              return !noCopyPropsPattern.test(key);
            }
            function isPromisified(fn) {
              try {
                return fn.__isPromisified__ === true;
              } catch (e) {
                return false;
              }
            }
            function hasPromisified(obj2, key, suffix) {
              var val = util.getDataPropertyOrDefault(
                obj2,
                key + suffix,
                defaultPromisified
              );
              return val ? isPromisified(val) : false;
            }
            function checkValid(ret2, suffix, suffixRegexp) {
              for (var i = 0; i < ret2.length; i += 2) {
                var key = ret2[i];
                if (suffixRegexp.test(key)) {
                  var keyWithoutAsyncSuffix = key.replace(suffixRegexp, "");
                  for (var j = 0; j < ret2.length; j += 2) {
                    if (ret2[j] === keyWithoutAsyncSuffix) {
                      throw new TypeError2("Cannot promisify an API that has normal methods with '%s'-suffix\n\n    See http://goo.gl/MqrFmX\n".replace("%s", suffix));
                    }
                  }
                }
              }
            }
            function promisifiableMethods(obj2, suffix, suffixRegexp, filter) {
              var keys = util.inheritedDataKeys(obj2);
              var ret2 = [];
              for (var i = 0; i < keys.length; ++i) {
                var key = keys[i];
                var value = obj2[key];
                var passesDefaultFilter = filter === defaultFilter ? true : defaultFilter(key, value, obj2);
                if (typeof value === "function" && !isPromisified(value) && !hasPromisified(obj2, key, suffix) && filter(key, value, obj2, passesDefaultFilter)) {
                  ret2.push(key, value);
                }
              }
              checkValid(ret2, suffix, suffixRegexp);
              return ret2;
            }
            var escapeIdentRegex = function(str) {
              return str.replace(/([$])/, "\\$");
            };
            var makeNodePromisifiedEval;
            if (false) {
              var switchCaseArgumentOrder = function(likelyArgumentCount) {
                var ret2 = [likelyArgumentCount];
                var min = Math.max(0, likelyArgumentCount - 1 - 3);
                for (var i = likelyArgumentCount - 1; i >= min; --i) {
                  ret2.push(i);
                }
                for (var i = likelyArgumentCount + 1; i <= 3; ++i) {
                  ret2.push(i);
                }
                return ret2;
              };
              var argumentSequence = function(argumentCount) {
                return util.filledRange(argumentCount, "_arg", "");
              };
              var parameterDeclaration = function(parameterCount2) {
                return util.filledRange(
                  Math.max(parameterCount2, 3),
                  "_arg",
                  ""
                );
              };
              var parameterCount = function(fn) {
                if (typeof fn.length === "number") {
                  return Math.max(Math.min(fn.length, 1023 + 1), 0);
                }
                return 0;
              };
              makeNodePromisifiedEval = function(callback, receiver2, originalName, fn, _, multiArgs) {
                var newParameterCount = Math.max(0, parameterCount(fn) - 1);
                var argumentOrder = switchCaseArgumentOrder(newParameterCount);
                var shouldProxyThis = typeof callback === "string" || receiver2 === THIS;
                function generateCallForArgumentCount(count) {
                  var args = argumentSequence(count).join(", ");
                  var comma = count > 0 ? ", " : "";
                  var ret2;
                  if (shouldProxyThis) {
                    ret2 = "ret = callback.call(this, {{args}}, nodeback); break;\n";
                  } else {
                    ret2 = receiver2 === void 0 ? "ret = callback({{args}}, nodeback); break;\n" : "ret = callback.call(receiver, {{args}}, nodeback); break;\n";
                  }
                  return ret2.replace("{{args}}", args).replace(", ", comma);
                }
                function generateArgumentSwitchCase() {
                  var ret2 = "";
                  for (var i = 0; i < argumentOrder.length; ++i) {
                    ret2 += "case " + argumentOrder[i] + ":" + generateCallForArgumentCount(argumentOrder[i]);
                  }
                  ret2 += "                                                             \n        default:                                                             \n            var args = new Array(len + 1);                                   \n            var i = 0;                                                       \n            for (var i = 0; i < len; ++i) {                                  \n               args[i] = arguments[i];                                       \n            }                                                                \n            args[i] = nodeback;                                              \n            [CodeForCall]                                                    \n            break;                                                           \n        ".replace("[CodeForCall]", shouldProxyThis ? "ret = callback.apply(this, args);\n" : "ret = callback.apply(receiver, args);\n");
                  return ret2;
                }
                var getFunctionCode = typeof callback === "string" ? "this != null ? this['" + callback + "'] : fn" : "fn";
                var body = "'use strict';                                                \n        var ret = function (Parameters) {                                    \n            'use strict';                                                    \n            var len = arguments.length;                                      \n            var promise = new Promise(INTERNAL);                             \n            promise._captureStackTrace();                                    \n            var nodeback = nodebackForPromise(promise, " + multiArgs + ");   \n            var ret;                                                         \n            var callback = tryCatch([GetFunctionCode]);                      \n            switch(len) {                                                    \n                [CodeForSwitchCase]                                          \n            }                                                                \n            if (ret === errorObj) {                                          \n                promise._rejectCallback(maybeWrapAsError(ret.e), true, true);\n            }                                                                \n            if (!promise._isFateSealed()) promise._setAsyncGuaranteed();     \n            return promise;                                                  \n        };                                                                   \n        notEnumerableProp(ret, '__isPromisified__', true);                   \n        return ret;                                                          \n    ".replace("[CodeForSwitchCase]", generateArgumentSwitchCase()).replace("[GetFunctionCode]", getFunctionCode);
                body = body.replace("Parameters", parameterDeclaration(newParameterCount));
                return new Function(
                  "Promise",
                  "fn",
                  "receiver",
                  "withAppended",
                  "maybeWrapAsError",
                  "nodebackForPromise",
                  "tryCatch",
                  "errorObj",
                  "notEnumerableProp",
                  "INTERNAL",
                  body
                )(
                  Promise3,
                  fn,
                  receiver2,
                  withAppended2,
                  maybeWrapAsError2,
                  nodebackForPromise,
                  util.tryCatch,
                  util.errorObj,
                  util.notEnumerableProp,
                  INTERNAL
                );
              };
            }
            function makeNodePromisifiedClosure(callback, receiver2, _, fn, __, multiArgs) {
              var defaultThis = /* @__PURE__ */ (function() {
                return this;
              })();
              var method = callback;
              if (typeof method === "string") {
                callback = fn;
              }
              function promisified() {
                var _receiver = receiver2;
                if (receiver2 === THIS) _receiver = this;
                var promise = new Promise3(INTERNAL);
                promise._captureStackTrace();
                var cb = typeof method === "string" && this !== defaultThis ? this[method] : callback;
                var fn2 = nodebackForPromise(promise, multiArgs);
                try {
                  cb.apply(_receiver, withAppended2(arguments, fn2));
                } catch (e) {
                  promise._rejectCallback(maybeWrapAsError2(e), true, true);
                }
                if (!promise._isFateSealed()) promise._setAsyncGuaranteed();
                return promise;
              }
              util.notEnumerableProp(promisified, "__isPromisified__", true);
              return promisified;
            }
            var makeNodePromisified = canEvaluate2 ? makeNodePromisifiedEval : makeNodePromisifiedClosure;
            function promisifyAll(obj2, suffix, filter, promisifier, multiArgs) {
              var suffixRegexp = new RegExp(escapeIdentRegex(suffix) + "$");
              var methods = promisifiableMethods(obj2, suffix, suffixRegexp, filter);
              for (var i = 0, len = methods.length; i < len; i += 2) {
                var key = methods[i];
                var fn = methods[i + 1];
                var promisifiedKey = key + suffix;
                if (promisifier === makeNodePromisified) {
                  obj2[promisifiedKey] = makeNodePromisified(key, THIS, key, fn, suffix, multiArgs);
                } else {
                  var promisified = promisifier(fn, function() {
                    return makeNodePromisified(
                      key,
                      THIS,
                      key,
                      fn,
                      suffix,
                      multiArgs
                    );
                  });
                  util.notEnumerableProp(promisified, "__isPromisified__", true);
                  obj2[promisifiedKey] = promisified;
                }
              }
              util.toFastProperties(obj2);
              return obj2;
            }
            function promisify(callback, receiver2, multiArgs) {
              return makeNodePromisified(
                callback,
                receiver2,
                void 0,
                callback,
                null,
                multiArgs
              );
            }
            Promise3.promisify = function(fn, options) {
              if (typeof fn !== "function") {
                throw new TypeError2("expecting a function but got " + util.classString(fn));
              }
              if (isPromisified(fn)) {
                return fn;
              }
              options = Object(options);
              var receiver2 = options.context === void 0 ? THIS : options.context;
              var multiArgs = !!options.multiArgs;
              var ret2 = promisify(fn, receiver2, multiArgs);
              util.copyDescriptors(fn, ret2, propsFilter);
              return ret2;
            };
            Promise3.promisifyAll = function(target, options) {
              if (typeof target !== "function" && typeof target !== "object") {
                throw new TypeError2("the target of promisifyAll must be an object or a function\n\n    See http://goo.gl/MqrFmX\n");
              }
              options = Object(options);
              var multiArgs = !!options.multiArgs;
              var suffix = options.suffix;
              if (typeof suffix !== "string") suffix = defaultSuffix;
              var filter = options.filter;
              if (typeof filter !== "function") filter = defaultFilter;
              var promisifier = options.promisifier;
              if (typeof promisifier !== "function") promisifier = makeNodePromisified;
              if (!util.isIdentifier(suffix)) {
                throw new RangeError("suffix must be a valid identifier\n\n    See http://goo.gl/MqrFmX\n");
              }
              var keys = util.inheritedDataKeys(target);
              for (var i = 0; i < keys.length; ++i) {
                var value = target[keys[i]];
                if (keys[i] !== "constructor" && util.isClass(value)) {
                  promisifyAll(
                    value.prototype,
                    suffix,
                    filter,
                    promisifier,
                    multiArgs
                  );
                  promisifyAll(value, suffix, filter, promisifier, multiArgs);
                }
              }
              return promisifyAll(target, suffix, filter, promisifier, multiArgs);
            };
          };
        }, { "./errors": 12, "./nodeback": 20, "./util": 36 }], 25: [function(_dereq_2, module2, exports2) {
          "use strict";
          module2.exports = function(Promise3, PromiseArray, tryConvertToPromise, apiRejection) {
            var util = _dereq_2("./util");
            var isObject2 = util.isObject;
            var es52 = _dereq_2("./es5");
            var Es6Map;
            if (typeof Map === "function") Es6Map = Map;
            var mapToEntries = /* @__PURE__ */ (function() {
              var index = 0;
              var size = 0;
              function extractEntry(value, key) {
                this[index] = value;
                this[index + size] = key;
                index++;
              }
              return function mapToEntries2(map) {
                size = map.size;
                index = 0;
                var ret2 = new Array(map.size * 2);
                map.forEach(extractEntry, ret2);
                return ret2;
              };
            })();
            var entriesToMap = function(entries) {
              var ret2 = new Es6Map();
              var length = entries.length / 2 | 0;
              for (var i = 0; i < length; ++i) {
                var key = entries[length + i];
                var value = entries[i];
                ret2.set(key, value);
              }
              return ret2;
            };
            function PropertiesPromiseArray(obj2) {
              var isMap = false;
              var entries;
              if (Es6Map !== void 0 && obj2 instanceof Es6Map) {
                entries = mapToEntries(obj2);
                isMap = true;
              } else {
                var keys = es52.keys(obj2);
                var len = keys.length;
                entries = new Array(len * 2);
                for (var i = 0; i < len; ++i) {
                  var key = keys[i];
                  entries[i] = obj2[key];
                  entries[i + len] = key;
                }
              }
              this.constructor$(entries);
              this._isMap = isMap;
              this._init$(void 0, isMap ? -6 : -3);
            }
            util.inherits(PropertiesPromiseArray, PromiseArray);
            PropertiesPromiseArray.prototype._init = function() {
            };
            PropertiesPromiseArray.prototype._promiseFulfilled = function(value, index) {
              this._values[index] = value;
              var totalResolved = ++this._totalResolved;
              if (totalResolved >= this._length) {
                var val;
                if (this._isMap) {
                  val = entriesToMap(this._values);
                } else {
                  val = {};
                  var keyOffset = this.length();
                  for (var i = 0, len = this.length(); i < len; ++i) {
                    val[this._values[i + keyOffset]] = this._values[i];
                  }
                }
                this._resolve(val);
                return true;
              }
              return false;
            };
            PropertiesPromiseArray.prototype.shouldCopyValues = function() {
              return false;
            };
            PropertiesPromiseArray.prototype.getActualLength = function(len) {
              return len >> 1;
            };
            function props(promises) {
              var ret2;
              var castValue = tryConvertToPromise(promises);
              if (!isObject2(castValue)) {
                return apiRejection("cannot await properties of a non-object\n\n    See http://goo.gl/MqrFmX\n");
              } else if (castValue instanceof Promise3) {
                ret2 = castValue._then(
                  Promise3.props,
                  void 0,
                  void 0,
                  void 0,
                  void 0
                );
              } else {
                ret2 = new PropertiesPromiseArray(castValue).promise();
              }
              if (castValue instanceof Promise3) {
                ret2._propagateFrom(castValue, 2);
              }
              return ret2;
            }
            Promise3.prototype.props = function() {
              return props(this);
            };
            Promise3.props = function(promises) {
              return props(promises);
            };
          };
        }, { "./es5": 13, "./util": 36 }], 26: [function(_dereq_2, module2, exports2) {
          "use strict";
          function arrayMove(src, srcIndex, dst, dstIndex, len) {
            for (var j = 0; j < len; ++j) {
              dst[j + dstIndex] = src[j + srcIndex];
              src[j + srcIndex] = void 0;
            }
          }
          function Queue(capacity) {
            this._capacity = capacity;
            this._length = 0;
            this._front = 0;
          }
          Queue.prototype._willBeOverCapacity = function(size) {
            return this._capacity < size;
          };
          Queue.prototype._pushOne = function(arg) {
            var length = this.length();
            this._checkCapacity(length + 1);
            var i = this._front + length & this._capacity - 1;
            this[i] = arg;
            this._length = length + 1;
          };
          Queue.prototype.push = function(fn, receiver2, arg) {
            var length = this.length() + 3;
            if (this._willBeOverCapacity(length)) {
              this._pushOne(fn);
              this._pushOne(receiver2);
              this._pushOne(arg);
              return;
            }
            var j = this._front + length - 3;
            this._checkCapacity(length);
            var wrapMask = this._capacity - 1;
            this[j + 0 & wrapMask] = fn;
            this[j + 1 & wrapMask] = receiver2;
            this[j + 2 & wrapMask] = arg;
            this._length = length;
          };
          Queue.prototype.shift = function() {
            var front = this._front, ret2 = this[front];
            this[front] = void 0;
            this._front = front + 1 & this._capacity - 1;
            this._length--;
            return ret2;
          };
          Queue.prototype.length = function() {
            return this._length;
          };
          Queue.prototype._checkCapacity = function(size) {
            if (this._capacity < size) {
              this._resizeTo(this._capacity << 1);
            }
          };
          Queue.prototype._resizeTo = function(capacity) {
            var oldCapacity = this._capacity;
            this._capacity = capacity;
            var front = this._front;
            var length = this._length;
            var moveItemsCount = front + length & oldCapacity - 1;
            arrayMove(this, 0, this, oldCapacity, moveItemsCount);
          };
          module2.exports = Queue;
        }, {}], 27: [function(_dereq_2, module2, exports2) {
          "use strict";
          module2.exports = function(Promise3, INTERNAL, tryConvertToPromise, apiRejection) {
            var util = _dereq_2("./util");
            var raceLater = function(promise) {
              return promise.then(function(array) {
                return race(array, promise);
              });
            };
            function race(promises, parent) {
              var maybePromise = tryConvertToPromise(promises);
              if (maybePromise instanceof Promise3) {
                return raceLater(maybePromise);
              } else {
                promises = util.asArray(promises);
                if (promises === null)
                  return apiRejection("expecting an array or an iterable object but got " + util.classString(promises));
              }
              var ret2 = new Promise3(INTERNAL);
              if (parent !== void 0) {
                ret2._propagateFrom(parent, 3);
              }
              var fulfill = ret2._fulfill;
              var reject2 = ret2._reject;
              for (var i = 0, len = promises.length; i < len; ++i) {
                var val = promises[i];
                if (val === void 0 && !(i in promises)) {
                  continue;
                }
                Promise3.cast(val)._then(fulfill, reject2, void 0, ret2, null);
              }
              return ret2;
            }
            Promise3.race = function(promises) {
              return race(promises, void 0);
            };
            Promise3.prototype.race = function() {
              return race(this, void 0);
            };
          };
        }, { "./util": 36 }], 28: [function(_dereq_2, module2, exports2) {
          "use strict";
          module2.exports = function(Promise3, PromiseArray, apiRejection, tryConvertToPromise, INTERNAL, debug) {
            var util = _dereq_2("./util");
            var tryCatch2 = util.tryCatch;
            function ReductionPromiseArray(promises, fn, initialValue, _each) {
              this.constructor$(promises);
              var context = Promise3._getContext();
              this._fn = util.contextBind(context, fn);
              if (initialValue !== void 0) {
                initialValue = Promise3.resolve(initialValue);
                initialValue._attachCancellationCallback(this);
              }
              this._initialValue = initialValue;
              this._currentCancellable = null;
              if (_each === INTERNAL) {
                this._eachValues = Array(this._length);
              } else if (_each === 0) {
                this._eachValues = null;
              } else {
                this._eachValues = void 0;
              }
              this._promise._captureStackTrace();
              this._init$(void 0, -5);
            }
            util.inherits(ReductionPromiseArray, PromiseArray);
            ReductionPromiseArray.prototype._gotAccum = function(accum) {
              if (this._eachValues !== void 0 && this._eachValues !== null && accum !== INTERNAL) {
                this._eachValues.push(accum);
              }
            };
            ReductionPromiseArray.prototype._eachComplete = function(value) {
              if (this._eachValues !== null) {
                this._eachValues.push(value);
              }
              return this._eachValues;
            };
            ReductionPromiseArray.prototype._init = function() {
            };
            ReductionPromiseArray.prototype._resolveEmptyArray = function() {
              this._resolve(this._eachValues !== void 0 ? this._eachValues : this._initialValue);
            };
            ReductionPromiseArray.prototype.shouldCopyValues = function() {
              return false;
            };
            ReductionPromiseArray.prototype._resolve = function(value) {
              this._promise._resolveCallback(value);
              this._values = null;
            };
            ReductionPromiseArray.prototype._resultCancelled = function(sender) {
              if (sender === this._initialValue) return this._cancel();
              if (this._isResolved()) return;
              this._resultCancelled$();
              if (this._currentCancellable instanceof Promise3) {
                this._currentCancellable.cancel();
              }
              if (this._initialValue instanceof Promise3) {
                this._initialValue.cancel();
              }
            };
            ReductionPromiseArray.prototype._iterate = function(values) {
              this._values = values;
              var value;
              var i;
              var length = values.length;
              if (this._initialValue !== void 0) {
                value = this._initialValue;
                i = 0;
              } else {
                value = Promise3.resolve(values[0]);
                i = 1;
              }
              this._currentCancellable = value;
              for (var j = i; j < length; ++j) {
                var maybePromise = values[j];
                if (maybePromise instanceof Promise3) {
                  maybePromise.suppressUnhandledRejections();
                }
              }
              if (!value.isRejected()) {
                for (; i < length; ++i) {
                  var ctx = {
                    accum: null,
                    value: values[i],
                    index: i,
                    length,
                    array: this
                  };
                  value = value._then(gotAccum, void 0, void 0, ctx, void 0);
                  if ((i & 127) === 0) {
                    value._setNoAsyncGuarantee();
                  }
                }
              }
              if (this._eachValues !== void 0) {
                value = value._then(this._eachComplete, void 0, void 0, this, void 0);
              }
              value._then(completed, completed, void 0, value, this);
            };
            Promise3.prototype.reduce = function(fn, initialValue) {
              return reduce(this, fn, initialValue, null);
            };
            Promise3.reduce = function(promises, fn, initialValue, _each) {
              return reduce(promises, fn, initialValue, _each);
            };
            function completed(valueOrReason, array) {
              if (this.isFulfilled()) {
                array._resolve(valueOrReason);
              } else {
                array._reject(valueOrReason);
              }
            }
            function reduce(promises, fn, initialValue, _each) {
              if (typeof fn !== "function") {
                return apiRejection("expecting a function but got " + util.classString(fn));
              }
              var array = new ReductionPromiseArray(promises, fn, initialValue, _each);
              return array.promise();
            }
            function gotAccum(accum) {
              this.accum = accum;
              this.array._gotAccum(accum);
              var value = tryConvertToPromise(this.value, this.array._promise);
              if (value instanceof Promise3) {
                this.array._currentCancellable = value;
                return value._then(gotValue, void 0, void 0, this, void 0);
              } else {
                return gotValue.call(this, value);
              }
            }
            function gotValue(value) {
              var array = this.array;
              var promise = array._promise;
              var fn = tryCatch2(array._fn);
              promise._pushContext();
              var ret2;
              if (array._eachValues !== void 0) {
                ret2 = fn.call(promise._boundValue(), value, this.index, this.length);
              } else {
                ret2 = fn.call(
                  promise._boundValue(),
                  this.accum,
                  value,
                  this.index,
                  this.length
                );
              }
              if (ret2 instanceof Promise3) {
                array._currentCancellable = ret2;
              }
              var promiseCreated = promise._popContext();
              debug.checkForgottenReturns(
                ret2,
                promiseCreated,
                array._eachValues !== void 0 ? "Promise.each" : "Promise.reduce",
                promise
              );
              return ret2;
            }
          };
        }, { "./util": 36 }], 29: [function(_dereq_2, module2, exports2) {
          "use strict";
          var util = _dereq_2("./util");
          var schedule;
          var noAsyncScheduler = function() {
            throw new Error("No async scheduler available\n\n    See http://goo.gl/MqrFmX\n");
          };
          var NativePromise = util.getNativePromise();
          if (util.isNode && typeof MutationObserver === "undefined") {
            var GlobalSetImmediate = global.setImmediate;
            var ProcessNextTick = process.nextTick;
            schedule = util.isRecentNode ? function(fn) {
              GlobalSetImmediate.call(global, fn);
            } : function(fn) {
              ProcessNextTick.call(process, fn);
            };
          } else if (typeof NativePromise === "function" && typeof NativePromise.resolve === "function") {
            var nativePromise = NativePromise.resolve();
            schedule = function(fn) {
              nativePromise.then(fn);
            };
          } else if (typeof MutationObserver !== "undefined" && !(typeof window !== "undefined" && window.navigator && (window.navigator.standalone || window.cordova)) && "classList" in document.documentElement) {
            schedule = (function() {
              var div = document.createElement("div");
              var opts = { attributes: true };
              var toggleScheduled = false;
              var div2 = document.createElement("div");
              var o2 = new MutationObserver(function() {
                div.classList.toggle("foo");
                toggleScheduled = false;
              });
              o2.observe(div2, opts);
              var scheduleToggle = function() {
                if (toggleScheduled) return;
                toggleScheduled = true;
                div2.classList.toggle("foo");
              };
              return function schedule2(fn) {
                var o = new MutationObserver(function() {
                  o.disconnect();
                  fn();
                });
                o.observe(div, opts);
                scheduleToggle();
              };
            })();
          } else if (typeof setImmediate !== "undefined") {
            schedule = function(fn) {
              setImmediate(fn);
            };
          } else if (typeof setTimeout !== "undefined") {
            schedule = function(fn) {
              setTimeout(fn, 0);
            };
          } else {
            schedule = noAsyncScheduler;
          }
          module2.exports = schedule;
        }, { "./util": 36 }], 30: [function(_dereq_2, module2, exports2) {
          "use strict";
          module2.exports = function(Promise3, PromiseArray, debug) {
            var PromiseInspection = Promise3.PromiseInspection;
            var util = _dereq_2("./util");
            function SettledPromiseArray(values) {
              this.constructor$(values);
            }
            util.inherits(SettledPromiseArray, PromiseArray);
            SettledPromiseArray.prototype._promiseResolved = function(index, inspection) {
              this._values[index] = inspection;
              var totalResolved = ++this._totalResolved;
              if (totalResolved >= this._length) {
                this._resolve(this._values);
                return true;
              }
              return false;
            };
            SettledPromiseArray.prototype._promiseFulfilled = function(value, index) {
              var ret2 = new PromiseInspection();
              ret2._bitField = 33554432;
              ret2._settledValueField = value;
              return this._promiseResolved(index, ret2);
            };
            SettledPromiseArray.prototype._promiseRejected = function(reason, index) {
              var ret2 = new PromiseInspection();
              ret2._bitField = 16777216;
              ret2._settledValueField = reason;
              return this._promiseResolved(index, ret2);
            };
            Promise3.settle = function(promises) {
              debug.deprecated(".settle()", ".reflect()");
              return new SettledPromiseArray(promises).promise();
            };
            Promise3.allSettled = function(promises) {
              return new SettledPromiseArray(promises).promise();
            };
            Promise3.prototype.settle = function() {
              return Promise3.settle(this);
            };
          };
        }, { "./util": 36 }], 31: [function(_dereq_2, module2, exports2) {
          "use strict";
          module2.exports = function(Promise3, PromiseArray, apiRejection) {
            var util = _dereq_2("./util");
            var RangeError2 = _dereq_2("./errors").RangeError;
            var AggregateError = _dereq_2("./errors").AggregateError;
            var isArray = util.isArray;
            var CANCELLATION = {};
            function SomePromiseArray(values) {
              this.constructor$(values);
              this._howMany = 0;
              this._unwrap = false;
              this._initialized = false;
            }
            util.inherits(SomePromiseArray, PromiseArray);
            SomePromiseArray.prototype._init = function() {
              if (!this._initialized) {
                return;
              }
              if (this._howMany === 0) {
                this._resolve([]);
                return;
              }
              this._init$(void 0, -5);
              var isArrayResolved = isArray(this._values);
              if (!this._isResolved() && isArrayResolved && this._howMany > this._canPossiblyFulfill()) {
                this._reject(this._getRangeError(this.length()));
              }
            };
            SomePromiseArray.prototype.init = function() {
              this._initialized = true;
              this._init();
            };
            SomePromiseArray.prototype.setUnwrap = function() {
              this._unwrap = true;
            };
            SomePromiseArray.prototype.howMany = function() {
              return this._howMany;
            };
            SomePromiseArray.prototype.setHowMany = function(count) {
              this._howMany = count;
            };
            SomePromiseArray.prototype._promiseFulfilled = function(value) {
              this._addFulfilled(value);
              if (this._fulfilled() === this.howMany()) {
                this._values.length = this.howMany();
                if (this.howMany() === 1 && this._unwrap) {
                  this._resolve(this._values[0]);
                } else {
                  this._resolve(this._values);
                }
                return true;
              }
              return false;
            };
            SomePromiseArray.prototype._promiseRejected = function(reason) {
              this._addRejected(reason);
              return this._checkOutcome();
            };
            SomePromiseArray.prototype._promiseCancelled = function() {
              if (this._values instanceof Promise3 || this._values == null) {
                return this._cancel();
              }
              this._addRejected(CANCELLATION);
              return this._checkOutcome();
            };
            SomePromiseArray.prototype._checkOutcome = function() {
              if (this.howMany() > this._canPossiblyFulfill()) {
                var e = new AggregateError();
                for (var i = this.length(); i < this._values.length; ++i) {
                  if (this._values[i] !== CANCELLATION) {
                    e.push(this._values[i]);
                  }
                }
                if (e.length > 0) {
                  this._reject(e);
                } else {
                  this._cancel();
                }
                return true;
              }
              return false;
            };
            SomePromiseArray.prototype._fulfilled = function() {
              return this._totalResolved;
            };
            SomePromiseArray.prototype._rejected = function() {
              return this._values.length - this.length();
            };
            SomePromiseArray.prototype._addRejected = function(reason) {
              this._values.push(reason);
            };
            SomePromiseArray.prototype._addFulfilled = function(value) {
              this._values[this._totalResolved++] = value;
            };
            SomePromiseArray.prototype._canPossiblyFulfill = function() {
              return this.length() - this._rejected();
            };
            SomePromiseArray.prototype._getRangeError = function(count) {
              var message = "Input array must contain at least " + this._howMany + " items but contains only " + count + " items";
              return new RangeError2(message);
            };
            SomePromiseArray.prototype._resolveEmptyArray = function() {
              this._reject(this._getRangeError(0));
            };
            function some(promises, howMany) {
              if ((howMany | 0) !== howMany || howMany < 0) {
                return apiRejection("expecting a positive integer\n\n    See http://goo.gl/MqrFmX\n");
              }
              var ret2 = new SomePromiseArray(promises);
              var promise = ret2.promise();
              ret2.setHowMany(howMany);
              ret2.init();
              return promise;
            }
            Promise3.some = function(promises, howMany) {
              return some(promises, howMany);
            };
            Promise3.prototype.some = function(howMany) {
              return some(this, howMany);
            };
            Promise3._SomePromiseArray = SomePromiseArray;
          };
        }, { "./errors": 12, "./util": 36 }], 32: [function(_dereq_2, module2, exports2) {
          "use strict";
          module2.exports = function(Promise3) {
            function PromiseInspection(promise) {
              if (promise !== void 0) {
                promise = promise._target();
                this._bitField = promise._bitField;
                this._settledValueField = promise._isFateSealed() ? promise._settledValue() : void 0;
              } else {
                this._bitField = 0;
                this._settledValueField = void 0;
              }
            }
            PromiseInspection.prototype._settledValue = function() {
              return this._settledValueField;
            };
            var value = PromiseInspection.prototype.value = function() {
              if (!this.isFulfilled()) {
                throw new TypeError("cannot get fulfillment value of a non-fulfilled promise\n\n    See http://goo.gl/MqrFmX\n");
              }
              return this._settledValue();
            };
            var reason = PromiseInspection.prototype.error = PromiseInspection.prototype.reason = function() {
              if (!this.isRejected()) {
                throw new TypeError("cannot get rejection reason of a non-rejected promise\n\n    See http://goo.gl/MqrFmX\n");
              }
              return this._settledValue();
            };
            var isFulfilled = PromiseInspection.prototype.isFulfilled = function() {
              return (this._bitField & 33554432) !== 0;
            };
            var isRejected = PromiseInspection.prototype.isRejected = function() {
              return (this._bitField & 16777216) !== 0;
            };
            var isPending = PromiseInspection.prototype.isPending = function() {
              return (this._bitField & 50397184) === 0;
            };
            var isResolved = PromiseInspection.prototype.isResolved = function() {
              return (this._bitField & 50331648) !== 0;
            };
            PromiseInspection.prototype.isCancelled = function() {
              return (this._bitField & 8454144) !== 0;
            };
            Promise3.prototype.__isCancelled = function() {
              return (this._bitField & 65536) === 65536;
            };
            Promise3.prototype._isCancelled = function() {
              return this._target().__isCancelled();
            };
            Promise3.prototype.isCancelled = function() {
              return (this._target()._bitField & 8454144) !== 0;
            };
            Promise3.prototype.isPending = function() {
              return isPending.call(this._target());
            };
            Promise3.prototype.isRejected = function() {
              return isRejected.call(this._target());
            };
            Promise3.prototype.isFulfilled = function() {
              return isFulfilled.call(this._target());
            };
            Promise3.prototype.isResolved = function() {
              return isResolved.call(this._target());
            };
            Promise3.prototype.value = function() {
              return value.call(this._target());
            };
            Promise3.prototype.reason = function() {
              var target = this._target();
              target._unsetRejectionIsUnhandled();
              return reason.call(target);
            };
            Promise3.prototype._value = function() {
              return this._settledValue();
            };
            Promise3.prototype._reason = function() {
              this._unsetRejectionIsUnhandled();
              return this._settledValue();
            };
            Promise3.PromiseInspection = PromiseInspection;
          };
        }, {}], 33: [function(_dereq_2, module2, exports2) {
          "use strict";
          module2.exports = function(Promise3, INTERNAL) {
            var util = _dereq_2("./util");
            var errorObj2 = util.errorObj;
            var isObject2 = util.isObject;
            function tryConvertToPromise(obj2, context) {
              if (isObject2(obj2)) {
                if (obj2 instanceof Promise3) return obj2;
                var then = getThen(obj2);
                if (then === errorObj2) {
                  if (context) context._pushContext();
                  var ret2 = Promise3.reject(then.e);
                  if (context) context._popContext();
                  return ret2;
                } else if (typeof then === "function") {
                  if (isAnyBluebirdPromise(obj2)) {
                    var ret2 = new Promise3(INTERNAL);
                    obj2._then(
                      ret2._fulfill,
                      ret2._reject,
                      void 0,
                      ret2,
                      null
                    );
                    return ret2;
                  }
                  return doThenable(obj2, then, context);
                }
              }
              return obj2;
            }
            function doGetThen(obj2) {
              return obj2.then;
            }
            function getThen(obj2) {
              try {
                return doGetThen(obj2);
              } catch (e) {
                errorObj2.e = e;
                return errorObj2;
              }
            }
            var hasProp = {}.hasOwnProperty;
            function isAnyBluebirdPromise(obj2) {
              try {
                return hasProp.call(obj2, "_promise0");
              } catch (e) {
                return false;
              }
            }
            function doThenable(x, then, context) {
              var promise = new Promise3(INTERNAL);
              var ret2 = promise;
              if (context) context._pushContext();
              promise._captureStackTrace();
              if (context) context._popContext();
              var synchronous = true;
              var result = util.tryCatch(then).call(x, resolve2, reject2);
              synchronous = false;
              if (promise && result === errorObj2) {
                promise._rejectCallback(result.e, true, true);
                promise = null;
              }
              function resolve2(value) {
                if (!promise) return;
                promise._resolveCallback(value);
                promise = null;
              }
              function reject2(reason) {
                if (!promise) return;
                promise._rejectCallback(reason, synchronous, true);
                promise = null;
              }
              return ret2;
            }
            return tryConvertToPromise;
          };
        }, { "./util": 36 }], 34: [function(_dereq_2, module2, exports2) {
          "use strict";
          module2.exports = function(Promise3, INTERNAL, debug) {
            var util = _dereq_2("./util");
            var TimeoutError = Promise3.TimeoutError;
            function HandleWrapper(handle) {
              this.handle = handle;
            }
            HandleWrapper.prototype._resultCancelled = function() {
              clearTimeout(this.handle);
            };
            var afterValue = function(value) {
              return delay(+this).thenReturn(value);
            };
            var delay = Promise3.delay = function(ms, value) {
              var ret2;
              var handle;
              if (value !== void 0) {
                ret2 = Promise3.resolve(value)._then(afterValue, null, null, ms, void 0);
                if (debug.cancellation() && value instanceof Promise3) {
                  ret2._setOnCancel(value);
                }
              } else {
                ret2 = new Promise3(INTERNAL);
                handle = setTimeout(function() {
                  ret2._fulfill();
                }, +ms);
                if (debug.cancellation()) {
                  ret2._setOnCancel(new HandleWrapper(handle));
                }
                ret2._captureStackTrace();
              }
              ret2._setAsyncGuaranteed();
              return ret2;
            };
            Promise3.prototype.delay = function(ms) {
              return delay(ms, this);
            };
            var afterTimeout = function(promise, message, parent) {
              var err2;
              if (typeof message !== "string") {
                if (message instanceof Error) {
                  err2 = message;
                } else {
                  err2 = new TimeoutError("operation timed out");
                }
              } else {
                err2 = new TimeoutError(message);
              }
              util.markAsOriginatingFromRejection(err2);
              promise._attachExtraTrace(err2);
              promise._reject(err2);
              if (parent != null) {
                parent.cancel();
              }
            };
            function successClear(value) {
              clearTimeout(this.handle);
              return value;
            }
            function failureClear(reason) {
              clearTimeout(this.handle);
              throw reason;
            }
            Promise3.prototype.timeout = function(ms, message) {
              ms = +ms;
              var ret2, parent;
              var handleWrapper = new HandleWrapper(setTimeout(function timeoutTimeout() {
                if (ret2.isPending()) {
                  afterTimeout(ret2, message, parent);
                }
              }, ms));
              if (debug.cancellation()) {
                parent = this.then();
                ret2 = parent._then(
                  successClear,
                  failureClear,
                  void 0,
                  handleWrapper,
                  void 0
                );
                ret2._setOnCancel(handleWrapper);
              } else {
                ret2 = this._then(
                  successClear,
                  failureClear,
                  void 0,
                  handleWrapper,
                  void 0
                );
              }
              return ret2;
            };
          };
        }, { "./util": 36 }], 35: [function(_dereq_2, module2, exports2) {
          "use strict";
          module2.exports = function(Promise3, apiRejection, tryConvertToPromise, createContext, INTERNAL, debug) {
            var util = _dereq_2("./util");
            var TypeError2 = _dereq_2("./errors").TypeError;
            var inherits2 = _dereq_2("./util").inherits;
            var errorObj2 = util.errorObj;
            var tryCatch2 = util.tryCatch;
            var NULL = {};
            function thrower2(e) {
              setTimeout(function() {
                throw e;
              }, 0);
            }
            function castPreservingDisposable(thenable) {
              var maybePromise = tryConvertToPromise(thenable);
              if (maybePromise !== thenable && typeof thenable._isDisposable === "function" && typeof thenable._getDisposer === "function" && thenable._isDisposable()) {
                maybePromise._setDisposable(thenable._getDisposer());
              }
              return maybePromise;
            }
            function dispose(resources, inspection) {
              var i = 0;
              var len = resources.length;
              var ret2 = new Promise3(INTERNAL);
              function iterator() {
                if (i >= len) return ret2._fulfill();
                var maybePromise = castPreservingDisposable(resources[i++]);
                if (maybePromise instanceof Promise3 && maybePromise._isDisposable()) {
                  try {
                    maybePromise = tryConvertToPromise(
                      maybePromise._getDisposer().tryDispose(inspection),
                      resources.promise
                    );
                  } catch (e) {
                    return thrower2(e);
                  }
                  if (maybePromise instanceof Promise3) {
                    return maybePromise._then(
                      iterator,
                      thrower2,
                      null,
                      null,
                      null
                    );
                  }
                }
                iterator();
              }
              iterator();
              return ret2;
            }
            function Disposer(data, promise, context) {
              this._data = data;
              this._promise = promise;
              this._context = context;
            }
            Disposer.prototype.data = function() {
              return this._data;
            };
            Disposer.prototype.promise = function() {
              return this._promise;
            };
            Disposer.prototype.resource = function() {
              if (this.promise().isFulfilled()) {
                return this.promise().value();
              }
              return NULL;
            };
            Disposer.prototype.tryDispose = function(inspection) {
              var resource = this.resource();
              var context = this._context;
              if (context !== void 0) context._pushContext();
              var ret2 = resource !== NULL ? this.doDispose(resource, inspection) : null;
              if (context !== void 0) context._popContext();
              this._promise._unsetDisposable();
              this._data = null;
              return ret2;
            };
            Disposer.isDisposer = function(d) {
              return d != null && typeof d.resource === "function" && typeof d.tryDispose === "function";
            };
            function FunctionDisposer(fn, promise, context) {
              this.constructor$(fn, promise, context);
            }
            inherits2(FunctionDisposer, Disposer);
            FunctionDisposer.prototype.doDispose = function(resource, inspection) {
              var fn = this.data();
              return fn.call(resource, resource, inspection);
            };
            function maybeUnwrapDisposer(value) {
              if (Disposer.isDisposer(value)) {
                this.resources[this.index]._setDisposable(value);
                return value.promise();
              }
              return value;
            }
            function ResourceList(length) {
              this.length = length;
              this.promise = null;
              this[length - 1] = null;
            }
            ResourceList.prototype._resultCancelled = function() {
              var len = this.length;
              for (var i = 0; i < len; ++i) {
                var item = this[i];
                if (item instanceof Promise3) {
                  item.cancel();
                }
              }
            };
            Promise3.using = function() {
              var len = arguments.length;
              if (len < 2) return apiRejection(
                "you must pass at least 2 arguments to Promise.using"
              );
              var fn = arguments[len - 1];
              if (typeof fn !== "function") {
                return apiRejection("expecting a function but got " + util.classString(fn));
              }
              var input;
              var spreadArgs = true;
              if (len === 2 && Array.isArray(arguments[0])) {
                input = arguments[0];
                len = input.length;
                spreadArgs = false;
              } else {
                input = arguments;
                len--;
              }
              var resources = new ResourceList(len);
              for (var i = 0; i < len; ++i) {
                var resource = input[i];
                if (Disposer.isDisposer(resource)) {
                  var disposer = resource;
                  resource = resource.promise();
                  resource._setDisposable(disposer);
                } else {
                  var maybePromise = tryConvertToPromise(resource);
                  if (maybePromise instanceof Promise3) {
                    resource = maybePromise._then(maybeUnwrapDisposer, null, null, {
                      resources,
                      index: i
                    }, void 0);
                  }
                }
                resources[i] = resource;
              }
              var reflectedResources = new Array(resources.length);
              for (var i = 0; i < reflectedResources.length; ++i) {
                reflectedResources[i] = Promise3.resolve(resources[i]).reflect();
              }
              var resultPromise = Promise3.all(reflectedResources).then(function(inspections) {
                for (var i2 = 0; i2 < inspections.length; ++i2) {
                  var inspection = inspections[i2];
                  if (inspection.isRejected()) {
                    errorObj2.e = inspection.error();
                    return errorObj2;
                  } else if (!inspection.isFulfilled()) {
                    resultPromise.cancel();
                    return;
                  }
                  inspections[i2] = inspection.value();
                }
                promise._pushContext();
                fn = tryCatch2(fn);
                var ret2 = spreadArgs ? fn.apply(void 0, inspections) : fn(inspections);
                var promiseCreated = promise._popContext();
                debug.checkForgottenReturns(
                  ret2,
                  promiseCreated,
                  "Promise.using",
                  promise
                );
                return ret2;
              });
              var promise = resultPromise.lastly(function() {
                var inspection = new Promise3.PromiseInspection(resultPromise);
                return dispose(resources, inspection);
              });
              resources.promise = promise;
              promise._setOnCancel(resources);
              return promise;
            };
            Promise3.prototype._setDisposable = function(disposer) {
              this._bitField = this._bitField | 131072;
              this._disposer = disposer;
            };
            Promise3.prototype._isDisposable = function() {
              return (this._bitField & 131072) > 0;
            };
            Promise3.prototype._getDisposer = function() {
              return this._disposer;
            };
            Promise3.prototype._unsetDisposable = function() {
              this._bitField = this._bitField & ~131072;
              this._disposer = void 0;
            };
            Promise3.prototype.disposer = function(fn) {
              if (typeof fn === "function") {
                return new FunctionDisposer(fn, this, createContext());
              }
              throw new TypeError2();
            };
          };
        }, { "./errors": 12, "./util": 36 }], 36: [function(_dereq_, module, exports) {
          "use strict";
          var es5 = _dereq_("./es5");
          var canEvaluate = typeof navigator == "undefined";
          var errorObj = { e: {} };
          var tryCatchTarget;
          var globalObject = typeof self !== "undefined" ? self : typeof window !== "undefined" ? window : typeof global !== "undefined" ? global : this !== void 0 ? this : null;
          function tryCatcher() {
            try {
              var target = tryCatchTarget;
              tryCatchTarget = null;
              return target.apply(this, arguments);
            } catch (e) {
              errorObj.e = e;
              return errorObj;
            }
          }
          function tryCatch(fn) {
            tryCatchTarget = fn;
            return tryCatcher;
          }
          var inherits = function(Child, Parent) {
            var hasProp = {}.hasOwnProperty;
            function T() {
              this.constructor = Child;
              this.constructor$ = Parent;
              for (var propertyName in Parent.prototype) {
                if (hasProp.call(Parent.prototype, propertyName) && propertyName.charAt(propertyName.length - 1) !== "$") {
                  this[propertyName + "$"] = Parent.prototype[propertyName];
                }
              }
            }
            T.prototype = Parent.prototype;
            Child.prototype = new T();
            return Child.prototype;
          };
          function isPrimitive(val) {
            return val == null || val === true || val === false || typeof val === "string" || typeof val === "number";
          }
          function isObject(value) {
            return typeof value === "function" || typeof value === "object" && value !== null;
          }
          function maybeWrapAsError(maybeError) {
            if (!isPrimitive(maybeError)) return maybeError;
            return new Error(safeToString(maybeError));
          }
          function withAppended(target, appendee) {
            var len = target.length;
            var ret2 = new Array(len + 1);
            var i;
            for (i = 0; i < len; ++i) {
              ret2[i] = target[i];
            }
            ret2[i] = appendee;
            return ret2;
          }
          function getDataPropertyOrDefault(obj2, key, defaultValue) {
            if (es5.isES5) {
              var desc = Object.getOwnPropertyDescriptor(obj2, key);
              if (desc != null) {
                return desc.get == null && desc.set == null ? desc.value : defaultValue;
              }
            } else {
              return {}.hasOwnProperty.call(obj2, key) ? obj2[key] : void 0;
            }
          }
          function notEnumerableProp(obj2, name, value) {
            if (isPrimitive(obj2)) return obj2;
            var descriptor = {
              value,
              configurable: true,
              enumerable: false,
              writable: true
            };
            es5.defineProperty(obj2, name, descriptor);
            return obj2;
          }
          function thrower(r) {
            throw r;
          }
          var inheritedDataKeys = (function() {
            var excludedPrototypes = [
              Array.prototype,
              Object.prototype,
              Function.prototype
            ];
            var isExcludedProto = function(val) {
              for (var i = 0; i < excludedPrototypes.length; ++i) {
                if (excludedPrototypes[i] === val) {
                  return true;
                }
              }
              return false;
            };
            if (es5.isES5) {
              var getKeys = Object.getOwnPropertyNames;
              return function(obj2) {
                var ret2 = [];
                var visitedKeys = /* @__PURE__ */ Object.create(null);
                while (obj2 != null && !isExcludedProto(obj2)) {
                  var keys;
                  try {
                    keys = getKeys(obj2);
                  } catch (e) {
                    return ret2;
                  }
                  for (var i = 0; i < keys.length; ++i) {
                    var key = keys[i];
                    if (visitedKeys[key]) continue;
                    visitedKeys[key] = true;
                    var desc = Object.getOwnPropertyDescriptor(obj2, key);
                    if (desc != null && desc.get == null && desc.set == null) {
                      ret2.push(key);
                    }
                  }
                  obj2 = es5.getPrototypeOf(obj2);
                }
                return ret2;
              };
            } else {
              var hasProp = {}.hasOwnProperty;
              return function(obj2) {
                if (isExcludedProto(obj2)) return [];
                var ret2 = [];
                enumeration: for (var key in obj2) {
                  if (hasProp.call(obj2, key)) {
                    ret2.push(key);
                  } else {
                    for (var i = 0; i < excludedPrototypes.length; ++i) {
                      if (hasProp.call(excludedPrototypes[i], key)) {
                        continue enumeration;
                      }
                    }
                    ret2.push(key);
                  }
                }
                return ret2;
              };
            }
          })();
          var thisAssignmentPattern = /this\s*\.\s*\S+\s*=/;
          function isClass(fn) {
            try {
              if (typeof fn === "function") {
                var keys = es5.names(fn.prototype);
                var hasMethods = es5.isES5 && keys.length > 1;
                var hasMethodsOtherThanConstructor = keys.length > 0 && !(keys.length === 1 && keys[0] === "constructor");
                var hasThisAssignmentAndStaticMethods = thisAssignmentPattern.test(fn + "") && es5.names(fn).length > 0;
                if (hasMethods || hasMethodsOtherThanConstructor || hasThisAssignmentAndStaticMethods) {
                  return true;
                }
              }
              return false;
            } catch (e) {
              return false;
            }
          }
          function toFastProperties(obj) {
            function FakeConstructor() {
            }
            FakeConstructor.prototype = obj;
            var receiver = new FakeConstructor();
            function ic() {
              return typeof receiver.foo;
            }
            ic();
            ic();
            return obj;
            eval(obj);
          }
          var rident = /^[a-z$_][a-z$_0-9]*$/i;
          function isIdentifier(str) {
            return rident.test(str);
          }
          function filledRange(count, prefix, suffix) {
            var ret2 = new Array(count);
            for (var i = 0; i < count; ++i) {
              ret2[i] = prefix + i + suffix;
            }
            return ret2;
          }
          function safeToString(obj2) {
            try {
              return obj2 + "";
            } catch (e) {
              return "[no string representation]";
            }
          }
          function isError(obj2) {
            return obj2 instanceof Error || obj2 !== null && typeof obj2 === "object" && typeof obj2.message === "string" && typeof obj2.name === "string";
          }
          function markAsOriginatingFromRejection(e) {
            try {
              notEnumerableProp(e, "isOperational", true);
            } catch (ignore) {
            }
          }
          function originatesFromRejection(e) {
            if (e == null) return false;
            return e instanceof Error["__BluebirdErrorTypes__"].OperationalError || e["isOperational"] === true;
          }
          function canAttachTrace(obj2) {
            return isError(obj2) && es5.propertyIsWritable(obj2, "stack");
          }
          var ensureErrorObject = (function() {
            if (!("stack" in new Error())) {
              return function(value) {
                if (canAttachTrace(value)) return value;
                try {
                  throw new Error(safeToString(value));
                } catch (err2) {
                  return err2;
                }
              };
            } else {
              return function(value) {
                if (canAttachTrace(value)) return value;
                return new Error(safeToString(value));
              };
            }
          })();
          function classString(obj2) {
            return {}.toString.call(obj2);
          }
          function copyDescriptors(from, to, filter) {
            var keys = es5.names(from);
            for (var i = 0; i < keys.length; ++i) {
              var key = keys[i];
              if (filter(key)) {
                try {
                  es5.defineProperty(to, key, es5.getDescriptor(from, key));
                } catch (ignore) {
                }
              }
            }
          }
          var asArray = function(v) {
            if (es5.isArray(v)) {
              return v;
            }
            return null;
          };
          if (typeof Symbol !== "undefined" && Symbol.iterator) {
            var ArrayFrom = typeof Array.from === "function" ? function(v) {
              return Array.from(v);
            } : function(v) {
              var ret2 = [];
              var it = v[Symbol.iterator]();
              var itResult;
              while (!(itResult = it.next()).done) {
                ret2.push(itResult.value);
              }
              return ret2;
            };
            asArray = function(v) {
              if (es5.isArray(v)) {
                return v;
              } else if (v != null && typeof v[Symbol.iterator] === "function") {
                return ArrayFrom(v);
              }
              return null;
            };
          }
          var isNode = typeof process !== "undefined" && classString(process).toLowerCase() === "[object process]";
          var hasEnvVariables = typeof process !== "undefined" && typeof process.env !== "undefined";
          function env(key) {
            return hasEnvVariables ? process.env[key] : void 0;
          }
          function getNativePromise() {
            if (typeof Promise === "function") {
              try {
                var promise = new Promise(function() {
                });
                if (classString(promise) === "[object Promise]") {
                  return Promise;
                }
              } catch (e) {
              }
            }
          }
          var reflectHandler;
          function contextBind(ctx, cb) {
            if (ctx === null || typeof cb !== "function" || cb === reflectHandler) {
              return cb;
            }
            if (ctx.domain !== null) {
              cb = ctx.domain.bind(cb);
            }
            var async = ctx.async;
            if (async !== null) {
              var old = cb;
              cb = function() {
                var args = new Array(2).concat([].slice.call(arguments));
                ;
                args[0] = old;
                args[1] = this;
                return async.runInAsyncScope.apply(async, args);
              };
            }
            return cb;
          }
          var ret = {
            setReflectHandler: function(fn) {
              reflectHandler = fn;
            },
            isClass,
            isIdentifier,
            inheritedDataKeys,
            getDataPropertyOrDefault,
            thrower,
            isArray: es5.isArray,
            asArray,
            notEnumerableProp,
            isPrimitive,
            isObject,
            isError,
            canEvaluate,
            errorObj,
            tryCatch,
            inherits,
            withAppended,
            maybeWrapAsError,
            toFastProperties,
            filledRange,
            toString: safeToString,
            canAttachTrace,
            ensureErrorObject,
            originatesFromRejection,
            markAsOriginatingFromRejection,
            classString,
            copyDescriptors,
            isNode,
            hasEnvVariables,
            env,
            global: globalObject,
            getNativePromise,
            contextBind
          };
          ret.isRecentNode = ret.isNode && (function() {
            var version;
            if (process.versions && process.versions.node) {
              version = process.versions.node.split(".").map(Number);
            } else if (process.version) {
              version = process.version.split(".").map(Number);
            }
            return version[0] === 0 && version[1] > 10 || version[0] > 0;
          })();
          ret.nodeSupportsAsyncResource = ret.isNode && (function() {
            var supportsAsync = false;
            try {
              var res = _dereq_("async_hooks").AsyncResource;
              supportsAsync = typeof res.prototype.runInAsyncScope === "function";
            } catch (e) {
              supportsAsync = false;
            }
            return supportsAsync;
          })();
          if (ret.isNode) ret.toFastProperties(process);
          try {
            throw new Error();
          } catch (e) {
            ret.lastLineError = e;
          }
          module.exports = ret;
        }, { "./es5": 13, "async_hooks": void 0 }] }, {}, [4])(4);
      });
      if (typeof window !== "undefined" && window !== null) {
        window.P = window.Promise;
      } else if (typeof self !== "undefined" && self !== null) {
        self.P = self.Promise;
      }
    }
  });

  // ../../../../../../Temp/phonics-mdict-inspect/goworks/bundle/node_modules/@goworks/mdict/node_modules/pako/dist/pako.esm.mjs
  var Z_FIXED$1 = 4;
  var Z_BINARY = 0;
  var Z_TEXT = 1;
  var Z_UNKNOWN$1 = 2;
  function zero$1(buf) {
    let len = buf.length;
    while (--len >= 0) {
      buf[len] = 0;
    }
  }
  var STORED_BLOCK = 0;
  var STATIC_TREES = 1;
  var DYN_TREES = 2;
  var MIN_MATCH$1 = 3;
  var MAX_MATCH$1 = 258;
  var LENGTH_CODES$1 = 29;
  var LITERALS$1 = 256;
  var L_CODES$1 = LITERALS$1 + 1 + LENGTH_CODES$1;
  var D_CODES$1 = 30;
  var BL_CODES$1 = 19;
  var HEAP_SIZE$1 = 2 * L_CODES$1 + 1;
  var MAX_BITS$1 = 15;
  var Buf_size = 16;
  var MAX_BL_BITS = 7;
  var END_BLOCK = 256;
  var REP_3_6 = 16;
  var REPZ_3_10 = 17;
  var REPZ_11_138 = 18;
  var extra_lbits = (
    /* extra bits for each length code */
    new Uint8Array([0, 0, 0, 0, 0, 0, 0, 0, 1, 1, 1, 1, 2, 2, 2, 2, 3, 3, 3, 3, 4, 4, 4, 4, 5, 5, 5, 5, 0])
  );
  var extra_dbits = (
    /* extra bits for each distance code */
    new Uint8Array([0, 0, 0, 0, 1, 1, 2, 2, 3, 3, 4, 4, 5, 5, 6, 6, 7, 7, 8, 8, 9, 9, 10, 10, 11, 11, 12, 12, 13, 13])
  );
  var extra_blbits = (
    /* extra bits for each bit length code */
    new Uint8Array([0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 2, 3, 7])
  );
  var bl_order = new Uint8Array([16, 17, 18, 0, 8, 7, 9, 6, 10, 5, 11, 4, 12, 3, 13, 2, 14, 1, 15]);
  var DIST_CODE_LEN = 512;
  var static_ltree = new Array((L_CODES$1 + 2) * 2);
  zero$1(static_ltree);
  var static_dtree = new Array(D_CODES$1 * 2);
  zero$1(static_dtree);
  var _dist_code = new Array(DIST_CODE_LEN);
  zero$1(_dist_code);
  var _length_code = new Array(MAX_MATCH$1 - MIN_MATCH$1 + 1);
  zero$1(_length_code);
  var base_length = new Array(LENGTH_CODES$1);
  zero$1(base_length);
  var base_dist = new Array(D_CODES$1);
  zero$1(base_dist);
  function StaticTreeDesc(static_tree, extra_bits, extra_base, elems, max_length) {
    this.static_tree = static_tree;
    this.extra_bits = extra_bits;
    this.extra_base = extra_base;
    this.elems = elems;
    this.max_length = max_length;
    this.has_stree = static_tree && static_tree.length;
  }
  var static_l_desc;
  var static_d_desc;
  var static_bl_desc;
  function TreeDesc(dyn_tree, stat_desc) {
    this.dyn_tree = dyn_tree;
    this.max_code = 0;
    this.stat_desc = stat_desc;
  }
  var d_code = (dist) => {
    return dist < 256 ? _dist_code[dist] : _dist_code[256 + (dist >>> 7)];
  };
  var put_short = (s, w) => {
    s.pending_buf[s.pending++] = w & 255;
    s.pending_buf[s.pending++] = w >>> 8 & 255;
  };
  var send_bits = (s, value, length) => {
    if (s.bi_valid > Buf_size - length) {
      s.bi_buf |= value << s.bi_valid & 65535;
      put_short(s, s.bi_buf);
      s.bi_buf = value >> Buf_size - s.bi_valid;
      s.bi_valid += length - Buf_size;
    } else {
      s.bi_buf |= value << s.bi_valid & 65535;
      s.bi_valid += length;
    }
  };
  var send_code = (s, c, tree) => {
    send_bits(
      s,
      tree[c * 2],
      tree[c * 2 + 1]
      /*.Len*/
    );
  };
  var bi_reverse = (code, len) => {
    let res = 0;
    do {
      res |= code & 1;
      code >>>= 1;
      res <<= 1;
    } while (--len > 0);
    return res >>> 1;
  };
  var bi_flush = (s) => {
    if (s.bi_valid === 16) {
      put_short(s, s.bi_buf);
      s.bi_buf = 0;
      s.bi_valid = 0;
    } else if (s.bi_valid >= 8) {
      s.pending_buf[s.pending++] = s.bi_buf & 255;
      s.bi_buf >>= 8;
      s.bi_valid -= 8;
    }
  };
  var gen_bitlen = (s, desc) => {
    const tree = desc.dyn_tree;
    const max_code = desc.max_code;
    const stree = desc.stat_desc.static_tree;
    const has_stree = desc.stat_desc.has_stree;
    const extra = desc.stat_desc.extra_bits;
    const base = desc.stat_desc.extra_base;
    const max_length = desc.stat_desc.max_length;
    let h;
    let n, m;
    let bits;
    let xbits;
    let f;
    let overflow = 0;
    for (bits = 0; bits <= MAX_BITS$1; bits++) {
      s.bl_count[bits] = 0;
    }
    tree[s.heap[s.heap_max] * 2 + 1] = 0;
    for (h = s.heap_max + 1; h < HEAP_SIZE$1; h++) {
      n = s.heap[h];
      bits = tree[tree[n * 2 + 1] * 2 + 1] + 1;
      if (bits > max_length) {
        bits = max_length;
        overflow++;
      }
      tree[n * 2 + 1] = bits;
      if (n > max_code) {
        continue;
      }
      s.bl_count[bits]++;
      xbits = 0;
      if (n >= base) {
        xbits = extra[n - base];
      }
      f = tree[n * 2];
      s.opt_len += f * (bits + xbits);
      if (has_stree) {
        s.static_len += f * (stree[n * 2 + 1] + xbits);
      }
    }
    if (overflow === 0) {
      return;
    }
    do {
      bits = max_length - 1;
      while (s.bl_count[bits] === 0) {
        bits--;
      }
      s.bl_count[bits]--;
      s.bl_count[bits + 1] += 2;
      s.bl_count[max_length]--;
      overflow -= 2;
    } while (overflow > 0);
    for (bits = max_length; bits !== 0; bits--) {
      n = s.bl_count[bits];
      while (n !== 0) {
        m = s.heap[--h];
        if (m > max_code) {
          continue;
        }
        if (tree[m * 2 + 1] !== bits) {
          s.opt_len += (bits - tree[m * 2 + 1]) * tree[m * 2];
          tree[m * 2 + 1] = bits;
        }
        n--;
      }
    }
  };
  var gen_codes = (tree, max_code, bl_count) => {
    const next_code = new Array(MAX_BITS$1 + 1);
    let code = 0;
    let bits;
    let n;
    for (bits = 1; bits <= MAX_BITS$1; bits++) {
      code = code + bl_count[bits - 1] << 1;
      next_code[bits] = code;
    }
    for (n = 0; n <= max_code; n++) {
      let len = tree[n * 2 + 1];
      if (len === 0) {
        continue;
      }
      tree[n * 2] = bi_reverse(next_code[len]++, len);
    }
  };
  var tr_static_init = () => {
    let n;
    let bits;
    let length;
    let code;
    let dist;
    const bl_count = new Array(MAX_BITS$1 + 1);
    length = 0;
    for (code = 0; code < LENGTH_CODES$1 - 1; code++) {
      base_length[code] = length;
      for (n = 0; n < 1 << extra_lbits[code]; n++) {
        _length_code[length++] = code;
      }
    }
    _length_code[length - 1] = code;
    dist = 0;
    for (code = 0; code < 16; code++) {
      base_dist[code] = dist;
      for (n = 0; n < 1 << extra_dbits[code]; n++) {
        _dist_code[dist++] = code;
      }
    }
    dist >>= 7;
    for (; code < D_CODES$1; code++) {
      base_dist[code] = dist << 7;
      for (n = 0; n < 1 << extra_dbits[code] - 7; n++) {
        _dist_code[256 + dist++] = code;
      }
    }
    for (bits = 0; bits <= MAX_BITS$1; bits++) {
      bl_count[bits] = 0;
    }
    n = 0;
    while (n <= 143) {
      static_ltree[n * 2 + 1] = 8;
      n++;
      bl_count[8]++;
    }
    while (n <= 255) {
      static_ltree[n * 2 + 1] = 9;
      n++;
      bl_count[9]++;
    }
    while (n <= 279) {
      static_ltree[n * 2 + 1] = 7;
      n++;
      bl_count[7]++;
    }
    while (n <= 287) {
      static_ltree[n * 2 + 1] = 8;
      n++;
      bl_count[8]++;
    }
    gen_codes(static_ltree, L_CODES$1 + 1, bl_count);
    for (n = 0; n < D_CODES$1; n++) {
      static_dtree[n * 2 + 1] = 5;
      static_dtree[n * 2] = bi_reverse(n, 5);
    }
    static_l_desc = new StaticTreeDesc(static_ltree, extra_lbits, LITERALS$1 + 1, L_CODES$1, MAX_BITS$1);
    static_d_desc = new StaticTreeDesc(static_dtree, extra_dbits, 0, D_CODES$1, MAX_BITS$1);
    static_bl_desc = new StaticTreeDesc(new Array(0), extra_blbits, 0, BL_CODES$1, MAX_BL_BITS);
  };
  var init_block = (s) => {
    let n;
    for (n = 0; n < L_CODES$1; n++) {
      s.dyn_ltree[n * 2] = 0;
    }
    for (n = 0; n < D_CODES$1; n++) {
      s.dyn_dtree[n * 2] = 0;
    }
    for (n = 0; n < BL_CODES$1; n++) {
      s.bl_tree[n * 2] = 0;
    }
    s.dyn_ltree[END_BLOCK * 2] = 1;
    s.opt_len = s.static_len = 0;
    s.sym_next = s.matches = 0;
  };
  var bi_windup = (s) => {
    if (s.bi_valid > 8) {
      put_short(s, s.bi_buf);
    } else if (s.bi_valid > 0) {
      s.pending_buf[s.pending++] = s.bi_buf;
    }
    s.bi_buf = 0;
    s.bi_valid = 0;
  };
  var smaller = (tree, n, m, depth) => {
    const _n2 = n * 2;
    const _m2 = m * 2;
    return tree[_n2] < tree[_m2] || tree[_n2] === tree[_m2] && depth[n] <= depth[m];
  };
  var pqdownheap = (s, tree, k) => {
    const v = s.heap[k];
    let j = k << 1;
    while (j <= s.heap_len) {
      if (j < s.heap_len && smaller(tree, s.heap[j + 1], s.heap[j], s.depth)) {
        j++;
      }
      if (smaller(tree, v, s.heap[j], s.depth)) {
        break;
      }
      s.heap[k] = s.heap[j];
      k = j;
      j <<= 1;
    }
    s.heap[k] = v;
  };
  var compress_block = (s, ltree, dtree) => {
    let dist;
    let lc;
    let sx = 0;
    let code;
    let extra;
    if (s.sym_next !== 0) {
      do {
        dist = s.pending_buf[s.sym_buf + sx++] & 255;
        dist += (s.pending_buf[s.sym_buf + sx++] & 255) << 8;
        lc = s.pending_buf[s.sym_buf + sx++];
        if (dist === 0) {
          send_code(s, lc, ltree);
        } else {
          code = _length_code[lc];
          send_code(s, code + LITERALS$1 + 1, ltree);
          extra = extra_lbits[code];
          if (extra !== 0) {
            lc -= base_length[code];
            send_bits(s, lc, extra);
          }
          dist--;
          code = d_code(dist);
          send_code(s, code, dtree);
          extra = extra_dbits[code];
          if (extra !== 0) {
            dist -= base_dist[code];
            send_bits(s, dist, extra);
          }
        }
      } while (sx < s.sym_next);
    }
    send_code(s, END_BLOCK, ltree);
  };
  var build_tree = (s, desc) => {
    const tree = desc.dyn_tree;
    const stree = desc.stat_desc.static_tree;
    const has_stree = desc.stat_desc.has_stree;
    const elems = desc.stat_desc.elems;
    let n, m;
    let max_code = -1;
    let node;
    s.heap_len = 0;
    s.heap_max = HEAP_SIZE$1;
    for (n = 0; n < elems; n++) {
      if (tree[n * 2] !== 0) {
        s.heap[++s.heap_len] = max_code = n;
        s.depth[n] = 0;
      } else {
        tree[n * 2 + 1] = 0;
      }
    }
    while (s.heap_len < 2) {
      node = s.heap[++s.heap_len] = max_code < 2 ? ++max_code : 0;
      tree[node * 2] = 1;
      s.depth[node] = 0;
      s.opt_len--;
      if (has_stree) {
        s.static_len -= stree[node * 2 + 1];
      }
    }
    desc.max_code = max_code;
    for (n = s.heap_len >> 1; n >= 1; n--) {
      pqdownheap(s, tree, n);
    }
    node = elems;
    do {
      n = s.heap[
        1
        /*SMALLEST*/
      ];
      s.heap[
        1
        /*SMALLEST*/
      ] = s.heap[s.heap_len--];
      pqdownheap(
        s,
        tree,
        1
        /*SMALLEST*/
      );
      m = s.heap[
        1
        /*SMALLEST*/
      ];
      s.heap[--s.heap_max] = n;
      s.heap[--s.heap_max] = m;
      tree[node * 2] = tree[n * 2] + tree[m * 2];
      s.depth[node] = (s.depth[n] >= s.depth[m] ? s.depth[n] : s.depth[m]) + 1;
      tree[n * 2 + 1] = tree[m * 2 + 1] = node;
      s.heap[
        1
        /*SMALLEST*/
      ] = node++;
      pqdownheap(
        s,
        tree,
        1
        /*SMALLEST*/
      );
    } while (s.heap_len >= 2);
    s.heap[--s.heap_max] = s.heap[
      1
      /*SMALLEST*/
    ];
    gen_bitlen(s, desc);
    gen_codes(tree, max_code, s.bl_count);
  };
  var scan_tree = (s, tree, max_code) => {
    let n;
    let prevlen = -1;
    let curlen;
    let nextlen = tree[0 * 2 + 1];
    let count = 0;
    let max_count = 7;
    let min_count = 4;
    if (nextlen === 0) {
      max_count = 138;
      min_count = 3;
    }
    tree[(max_code + 1) * 2 + 1] = 65535;
    for (n = 0; n <= max_code; n++) {
      curlen = nextlen;
      nextlen = tree[(n + 1) * 2 + 1];
      if (++count < max_count && curlen === nextlen) {
        continue;
      } else if (count < min_count) {
        s.bl_tree[curlen * 2] += count;
      } else if (curlen !== 0) {
        if (curlen !== prevlen) {
          s.bl_tree[curlen * 2]++;
        }
        s.bl_tree[REP_3_6 * 2]++;
      } else if (count <= 10) {
        s.bl_tree[REPZ_3_10 * 2]++;
      } else {
        s.bl_tree[REPZ_11_138 * 2]++;
      }
      count = 0;
      prevlen = curlen;
      if (nextlen === 0) {
        max_count = 138;
        min_count = 3;
      } else if (curlen === nextlen) {
        max_count = 6;
        min_count = 3;
      } else {
        max_count = 7;
        min_count = 4;
      }
    }
  };
  var send_tree = (s, tree, max_code) => {
    let n;
    let prevlen = -1;
    let curlen;
    let nextlen = tree[0 * 2 + 1];
    let count = 0;
    let max_count = 7;
    let min_count = 4;
    if (nextlen === 0) {
      max_count = 138;
      min_count = 3;
    }
    for (n = 0; n <= max_code; n++) {
      curlen = nextlen;
      nextlen = tree[(n + 1) * 2 + 1];
      if (++count < max_count && curlen === nextlen) {
        continue;
      } else if (count < min_count) {
        do {
          send_code(s, curlen, s.bl_tree);
        } while (--count !== 0);
      } else if (curlen !== 0) {
        if (curlen !== prevlen) {
          send_code(s, curlen, s.bl_tree);
          count--;
        }
        send_code(s, REP_3_6, s.bl_tree);
        send_bits(s, count - 3, 2);
      } else if (count <= 10) {
        send_code(s, REPZ_3_10, s.bl_tree);
        send_bits(s, count - 3, 3);
      } else {
        send_code(s, REPZ_11_138, s.bl_tree);
        send_bits(s, count - 11, 7);
      }
      count = 0;
      prevlen = curlen;
      if (nextlen === 0) {
        max_count = 138;
        min_count = 3;
      } else if (curlen === nextlen) {
        max_count = 6;
        min_count = 3;
      } else {
        max_count = 7;
        min_count = 4;
      }
    }
  };
  var build_bl_tree = (s) => {
    let max_blindex;
    scan_tree(s, s.dyn_ltree, s.l_desc.max_code);
    scan_tree(s, s.dyn_dtree, s.d_desc.max_code);
    build_tree(s, s.bl_desc);
    for (max_blindex = BL_CODES$1 - 1; max_blindex >= 3; max_blindex--) {
      if (s.bl_tree[bl_order[max_blindex] * 2 + 1] !== 0) {
        break;
      }
    }
    s.opt_len += 3 * (max_blindex + 1) + 5 + 5 + 4;
    return max_blindex;
  };
  var send_all_trees = (s, lcodes, dcodes, blcodes) => {
    let rank2;
    send_bits(s, lcodes - 257, 5);
    send_bits(s, dcodes - 1, 5);
    send_bits(s, blcodes - 4, 4);
    for (rank2 = 0; rank2 < blcodes; rank2++) {
      send_bits(s, s.bl_tree[bl_order[rank2] * 2 + 1], 3);
    }
    send_tree(s, s.dyn_ltree, lcodes - 1);
    send_tree(s, s.dyn_dtree, dcodes - 1);
  };
  var detect_data_type = (s) => {
    let block_mask = 4093624447;
    let n;
    for (n = 0; n <= 31; n++, block_mask >>>= 1) {
      if (block_mask & 1 && s.dyn_ltree[n * 2] !== 0) {
        return Z_BINARY;
      }
    }
    if (s.dyn_ltree[9 * 2] !== 0 || s.dyn_ltree[10 * 2] !== 0 || s.dyn_ltree[13 * 2] !== 0) {
      return Z_TEXT;
    }
    for (n = 32; n < LITERALS$1; n++) {
      if (s.dyn_ltree[n * 2] !== 0) {
        return Z_TEXT;
      }
    }
    return Z_BINARY;
  };
  var static_init_done = false;
  var _tr_init$1 = (s) => {
    if (!static_init_done) {
      tr_static_init();
      static_init_done = true;
    }
    s.l_desc = new TreeDesc(s.dyn_ltree, static_l_desc);
    s.d_desc = new TreeDesc(s.dyn_dtree, static_d_desc);
    s.bl_desc = new TreeDesc(s.bl_tree, static_bl_desc);
    s.bi_buf = 0;
    s.bi_valid = 0;
    init_block(s);
  };
  var _tr_stored_block$1 = (s, buf, stored_len, last) => {
    send_bits(s, (STORED_BLOCK << 1) + (last ? 1 : 0), 3);
    bi_windup(s);
    put_short(s, stored_len);
    put_short(s, ~stored_len);
    if (stored_len) {
      s.pending_buf.set(s.window.subarray(buf, buf + stored_len), s.pending);
    }
    s.pending += stored_len;
  };
  var _tr_align$1 = (s) => {
    send_bits(s, STATIC_TREES << 1, 3);
    send_code(s, END_BLOCK, static_ltree);
    bi_flush(s);
  };
  var _tr_flush_block$1 = (s, buf, stored_len, last) => {
    let opt_lenb, static_lenb;
    let max_blindex = 0;
    if (s.level > 0) {
      if (s.strm.data_type === Z_UNKNOWN$1) {
        s.strm.data_type = detect_data_type(s);
      }
      build_tree(s, s.l_desc);
      build_tree(s, s.d_desc);
      max_blindex = build_bl_tree(s);
      opt_lenb = s.opt_len + 3 + 7 >>> 3;
      static_lenb = s.static_len + 3 + 7 >>> 3;
      if (static_lenb <= opt_lenb) {
        opt_lenb = static_lenb;
      }
    } else {
      opt_lenb = static_lenb = stored_len + 5;
    }
    if (stored_len + 4 <= opt_lenb && buf !== -1) {
      _tr_stored_block$1(s, buf, stored_len, last);
    } else if (s.strategy === Z_FIXED$1 || static_lenb === opt_lenb) {
      send_bits(s, (STATIC_TREES << 1) + (last ? 1 : 0), 3);
      compress_block(s, static_ltree, static_dtree);
    } else {
      send_bits(s, (DYN_TREES << 1) + (last ? 1 : 0), 3);
      send_all_trees(s, s.l_desc.max_code + 1, s.d_desc.max_code + 1, max_blindex + 1);
      compress_block(s, s.dyn_ltree, s.dyn_dtree);
    }
    init_block(s);
    if (last) {
      bi_windup(s);
    }
  };
  var _tr_tally$1 = (s, dist, lc) => {
    s.pending_buf[s.sym_buf + s.sym_next++] = dist;
    s.pending_buf[s.sym_buf + s.sym_next++] = dist >> 8;
    s.pending_buf[s.sym_buf + s.sym_next++] = lc;
    if (dist === 0) {
      s.dyn_ltree[lc * 2]++;
    } else {
      s.matches++;
      dist--;
      s.dyn_ltree[(_length_code[lc] + LITERALS$1 + 1) * 2]++;
      s.dyn_dtree[d_code(dist) * 2]++;
    }
    return s.sym_next === s.sym_end;
  };
  var _tr_init_1 = _tr_init$1;
  var _tr_stored_block_1 = _tr_stored_block$1;
  var _tr_flush_block_1 = _tr_flush_block$1;
  var _tr_tally_1 = _tr_tally$1;
  var _tr_align_1 = _tr_align$1;
  var trees = {
    _tr_init: _tr_init_1,
    _tr_stored_block: _tr_stored_block_1,
    _tr_flush_block: _tr_flush_block_1,
    _tr_tally: _tr_tally_1,
    _tr_align: _tr_align_1
  };
  var adler32 = (adler, buf, len, pos) => {
    let s1 = adler & 65535 | 0, s2 = adler >>> 16 & 65535 | 0, n = 0;
    while (len !== 0) {
      n = len > 2e3 ? 2e3 : len;
      len -= n;
      do {
        s1 = s1 + buf[pos++] | 0;
        s2 = s2 + s1 | 0;
      } while (--n);
      s1 %= 65521;
      s2 %= 65521;
    }
    return s1 | s2 << 16 | 0;
  };
  var adler32_1 = adler32;
  var makeTable = () => {
    let c, table = [];
    for (var n = 0; n < 256; n++) {
      c = n;
      for (var k = 0; k < 8; k++) {
        c = c & 1 ? 3988292384 ^ c >>> 1 : c >>> 1;
      }
      table[n] = c;
    }
    return table;
  };
  var crcTable = new Uint32Array(makeTable());
  var crc32 = (crc, buf, len, pos) => {
    const t = crcTable;
    const end = pos + len;
    crc ^= -1;
    for (let i = pos; i < end; i++) {
      crc = crc >>> 8 ^ t[(crc ^ buf[i]) & 255];
    }
    return crc ^ -1;
  };
  var crc32_1 = crc32;
  var messages = {
    2: "need dictionary",
    /* Z_NEED_DICT       2  */
    1: "stream end",
    /* Z_STREAM_END      1  */
    0: "",
    /* Z_OK              0  */
    "-1": "file error",
    /* Z_ERRNO         (-1) */
    "-2": "stream error",
    /* Z_STREAM_ERROR  (-2) */
    "-3": "data error",
    /* Z_DATA_ERROR    (-3) */
    "-4": "insufficient memory",
    /* Z_MEM_ERROR     (-4) */
    "-5": "buffer error",
    /* Z_BUF_ERROR     (-5) */
    "-6": "incompatible version"
    /* Z_VERSION_ERROR (-6) */
  };
  var constants$2 = {
    /* Allowed flush values; see deflate() and inflate() below for details */
    Z_NO_FLUSH: 0,
    Z_PARTIAL_FLUSH: 1,
    Z_SYNC_FLUSH: 2,
    Z_FULL_FLUSH: 3,
    Z_FINISH: 4,
    Z_BLOCK: 5,
    Z_TREES: 6,
    /* Return codes for the compression/decompression functions. Negative values
    * are errors, positive values are used for special but normal events.
    */
    Z_OK: 0,
    Z_STREAM_END: 1,
    Z_NEED_DICT: 2,
    Z_ERRNO: -1,
    Z_STREAM_ERROR: -2,
    Z_DATA_ERROR: -3,
    Z_MEM_ERROR: -4,
    Z_BUF_ERROR: -5,
    //Z_VERSION_ERROR: -6,
    /* compression levels */
    Z_NO_COMPRESSION: 0,
    Z_BEST_SPEED: 1,
    Z_BEST_COMPRESSION: 9,
    Z_DEFAULT_COMPRESSION: -1,
    Z_FILTERED: 1,
    Z_HUFFMAN_ONLY: 2,
    Z_RLE: 3,
    Z_FIXED: 4,
    Z_DEFAULT_STRATEGY: 0,
    /* Possible values of the data_type field (though see inflate()) */
    Z_BINARY: 0,
    Z_TEXT: 1,
    //Z_ASCII:                1, // = Z_TEXT (deprecated)
    Z_UNKNOWN: 2,
    /* The deflate compression method */
    Z_DEFLATED: 8
    //Z_NULL:                 null // Use -1 or null inline, depending on var type
  };
  var { _tr_init, _tr_stored_block, _tr_flush_block, _tr_tally, _tr_align } = trees;
  var {
    Z_NO_FLUSH: Z_NO_FLUSH$2,
    Z_PARTIAL_FLUSH,
    Z_FULL_FLUSH: Z_FULL_FLUSH$1,
    Z_FINISH: Z_FINISH$3,
    Z_BLOCK: Z_BLOCK$1,
    Z_OK: Z_OK$3,
    Z_STREAM_END: Z_STREAM_END$3,
    Z_STREAM_ERROR: Z_STREAM_ERROR$2,
    Z_DATA_ERROR: Z_DATA_ERROR$2,
    Z_BUF_ERROR: Z_BUF_ERROR$2,
    Z_DEFAULT_COMPRESSION: Z_DEFAULT_COMPRESSION$1,
    Z_FILTERED,
    Z_HUFFMAN_ONLY,
    Z_RLE,
    Z_FIXED,
    Z_DEFAULT_STRATEGY: Z_DEFAULT_STRATEGY$1,
    Z_UNKNOWN,
    Z_DEFLATED: Z_DEFLATED$2
  } = constants$2;
  var MAX_MEM_LEVEL = 9;
  var MAX_WBITS$1 = 15;
  var DEF_MEM_LEVEL = 8;
  var LENGTH_CODES = 29;
  var LITERALS = 256;
  var L_CODES = LITERALS + 1 + LENGTH_CODES;
  var D_CODES = 30;
  var BL_CODES = 19;
  var HEAP_SIZE = 2 * L_CODES + 1;
  var MAX_BITS = 15;
  var MIN_MATCH = 3;
  var MAX_MATCH = 258;
  var MIN_LOOKAHEAD = MAX_MATCH + MIN_MATCH + 1;
  var PRESET_DICT = 32;
  var INIT_STATE = 42;
  var GZIP_STATE = 57;
  var EXTRA_STATE = 69;
  var NAME_STATE = 73;
  var COMMENT_STATE = 91;
  var HCRC_STATE = 103;
  var BUSY_STATE = 113;
  var FINISH_STATE = 666;
  var BS_NEED_MORE = 1;
  var BS_BLOCK_DONE = 2;
  var BS_FINISH_STARTED = 3;
  var BS_FINISH_DONE = 4;
  var OS_CODE = 3;
  var err = (strm, errorCode) => {
    strm.msg = messages[errorCode];
    return errorCode;
  };
  var rank = (f) => {
    return f * 2 - (f > 4 ? 9 : 0);
  };
  var zero = (buf) => {
    let len = buf.length;
    while (--len >= 0) {
      buf[len] = 0;
    }
  };
  var slide_hash = (s) => {
    let n, m;
    let p;
    let wsize = s.w_size;
    n = s.hash_size;
    p = n;
    do {
      m = s.head[--p];
      s.head[p] = m >= wsize ? m - wsize : 0;
    } while (--n);
    n = wsize;
    p = n;
    do {
      m = s.prev[--p];
      s.prev[p] = m >= wsize ? m - wsize : 0;
    } while (--n);
  };
  var HASH = (s, prev, data) => (prev << s.hash_shift ^ data) & s.hash_mask;
  var INSERT_STRING = (s, str) => {
    let h;
    if (s.legacy_hash) {
      h = s.ins_h = HASH(s, s.ins_h, s.window[str + MIN_MATCH - 1]);
    } else {
      const w = s.window;
      const value = w[str] | w[str + 1] << 8 | w[str + 2] << 16 | w[str + 3] << 24;
      h = s.ins_h = Math.imul(value, 66521) + 66521 >>> 16 & s.hash_mask;
    }
    const hash_head = s.prev[str & s.w_mask] = s.head[h];
    s.head[h] = str;
    return hash_head;
  };
  var flush_pending = (strm) => {
    const s = strm.state;
    let len = s.pending;
    if (len > strm.avail_out) {
      len = strm.avail_out;
    }
    if (len === 0) {
      return;
    }
    strm.output.set(s.pending_buf.subarray(s.pending_out, s.pending_out + len), strm.next_out);
    strm.next_out += len;
    s.pending_out += len;
    strm.total_out += len;
    strm.avail_out -= len;
    s.pending -= len;
    if (s.pending === 0) {
      s.pending_out = 0;
    }
  };
  var flush_block_only = (s, last) => {
    _tr_flush_block(s, s.block_start >= 0 ? s.block_start : -1, s.strstart - s.block_start, last);
    s.block_start = s.strstart;
    flush_pending(s.strm);
  };
  var put_byte = (s, b) => {
    s.pending_buf[s.pending++] = b;
  };
  var putShortMSB = (s, b) => {
    s.pending_buf[s.pending++] = b >>> 8 & 255;
    s.pending_buf[s.pending++] = b & 255;
  };
  var read_buf = (strm, buf, start, size) => {
    let len = strm.avail_in;
    if (len > size) {
      len = size;
    }
    if (len === 0) {
      return 0;
    }
    strm.avail_in -= len;
    buf.set(strm.input.subarray(strm.next_in, strm.next_in + len), start);
    if (strm.state.wrap === 1) {
      strm.adler = adler32_1(strm.adler, buf, len, start);
    } else if (strm.state.wrap === 2) {
      strm.adler = crc32_1(strm.adler, buf, len, start);
    }
    strm.next_in += len;
    strm.total_in += len;
    return len;
  };
  var longest_match = (s, cur_match) => {
    let chain_length = s.max_chain_length;
    let scan = s.strstart;
    let match;
    let len;
    let best_len = s.prev_length;
    let nice_match = s.nice_match;
    const limit = s.strstart > s.w_size - MIN_LOOKAHEAD ? s.strstart - (s.w_size - MIN_LOOKAHEAD) : 0;
    const _win = s.window;
    const wmask = s.w_mask;
    const prev = s.prev;
    const strend = s.strstart + MAX_MATCH;
    let scan_end1 = _win[scan + best_len - 1];
    let scan_end = _win[scan + best_len];
    if (s.prev_length >= s.good_match) {
      chain_length >>= 2;
    }
    if (nice_match > s.lookahead) {
      nice_match = s.lookahead;
    }
    do {
      match = cur_match;
      if (_win[match + best_len] !== scan_end || _win[match + best_len - 1] !== scan_end1 || _win[match] !== _win[scan] || _win[++match] !== _win[scan + 1]) {
        continue;
      }
      scan += 2;
      match++;
      do {
      } while (_win[++scan] === _win[++match] && _win[++scan] === _win[++match] && _win[++scan] === _win[++match] && _win[++scan] === _win[++match] && _win[++scan] === _win[++match] && _win[++scan] === _win[++match] && _win[++scan] === _win[++match] && _win[++scan] === _win[++match] && scan < strend);
      len = MAX_MATCH - (strend - scan);
      scan = strend - MAX_MATCH;
      if (len > best_len) {
        s.match_start = cur_match;
        best_len = len;
        if (len >= nice_match) {
          break;
        }
        scan_end1 = _win[scan + best_len - 1];
        scan_end = _win[scan + best_len];
      }
    } while ((cur_match = prev[cur_match & wmask]) > limit && --chain_length !== 0);
    if (best_len <= s.lookahead) {
      return best_len;
    }
    return s.lookahead;
  };
  var fill_window = (s) => {
    const _w_size = s.w_size;
    let n, more, str;
    do {
      more = s.window_size - s.lookahead - s.strstart;
      if (s.strstart >= _w_size + (_w_size - MIN_LOOKAHEAD)) {
        s.window.set(s.window.subarray(_w_size, _w_size + _w_size - more), 0);
        s.match_start -= _w_size;
        s.strstart -= _w_size;
        s.block_start -= _w_size;
        if (s.insert > s.strstart) {
          s.insert = s.strstart;
        }
        slide_hash(s);
        more += _w_size;
      }
      if (s.strm.avail_in === 0) {
        break;
      }
      n = read_buf(s.strm, s.window, s.strstart + s.lookahead, more);
      s.lookahead += n;
      if (!s.legacy_hash) {
        if (s.lookahead + s.insert > MIN_MATCH) {
          str = s.strstart - s.insert;
          while (s.insert) {
            INSERT_STRING(s, str);
            str++;
            s.insert--;
            if (s.lookahead + s.insert <= MIN_MATCH) {
              break;
            }
          }
        }
      } else if (s.lookahead + s.insert >= MIN_MATCH) {
        str = s.strstart - s.insert;
        s.ins_h = s.window[str];
        s.ins_h = HASH(s, s.ins_h, s.window[str + 1]);
        while (s.insert) {
          INSERT_STRING(s, str);
          str++;
          s.insert--;
          if (s.lookahead + s.insert < MIN_MATCH) {
            break;
          }
        }
      }
    } while (s.lookahead < MIN_LOOKAHEAD && s.strm.avail_in !== 0);
  };
  var deflate_stored = (s, flush) => {
    let min_block = s.pending_buf_size - 5 > s.w_size ? s.w_size : s.pending_buf_size - 5;
    let len, left, have, last = 0;
    let used = s.strm.avail_in;
    do {
      len = 65535;
      have = s.bi_valid + 42 >> 3;
      if (s.strm.avail_out < have) {
        break;
      }
      have = s.strm.avail_out - have;
      left = s.strstart - s.block_start;
      if (len > left + s.strm.avail_in) {
        len = left + s.strm.avail_in;
      }
      if (len > have) {
        len = have;
      }
      if (len < min_block && (len === 0 && flush !== Z_FINISH$3 || flush === Z_NO_FLUSH$2 || len !== left + s.strm.avail_in)) {
        break;
      }
      last = flush === Z_FINISH$3 && len === left + s.strm.avail_in ? 1 : 0;
      _tr_stored_block(s, 0, 0, last);
      s.pending_buf[s.pending - 4] = len;
      s.pending_buf[s.pending - 3] = len >> 8;
      s.pending_buf[s.pending - 2] = ~len;
      s.pending_buf[s.pending - 1] = ~len >> 8;
      flush_pending(s.strm);
      if (left) {
        if (left > len) {
          left = len;
        }
        s.strm.output.set(s.window.subarray(s.block_start, s.block_start + left), s.strm.next_out);
        s.strm.next_out += left;
        s.strm.avail_out -= left;
        s.strm.total_out += left;
        s.block_start += left;
        len -= left;
      }
      if (len) {
        read_buf(s.strm, s.strm.output, s.strm.next_out, len);
        s.strm.next_out += len;
        s.strm.avail_out -= len;
        s.strm.total_out += len;
      }
    } while (last === 0);
    used -= s.strm.avail_in;
    if (used) {
      if (used >= s.w_size) {
        s.matches = 2;
        s.window.set(s.strm.input.subarray(s.strm.next_in - s.w_size, s.strm.next_in), 0);
        s.strstart = s.w_size;
        s.insert = s.strstart;
      } else {
        if (s.window_size - s.strstart <= used) {
          s.strstart -= s.w_size;
          s.window.set(s.window.subarray(s.w_size, s.w_size + s.strstart), 0);
          if (s.matches < 2) {
            s.matches++;
          }
          if (s.insert > s.strstart) {
            s.insert = s.strstart;
          }
        }
        s.window.set(s.strm.input.subarray(s.strm.next_in - used, s.strm.next_in), s.strstart);
        s.strstart += used;
        s.insert += used > s.w_size - s.insert ? s.w_size - s.insert : used;
      }
      s.block_start = s.strstart;
    }
    if (s.high_water < s.strstart) {
      s.high_water = s.strstart;
    }
    if (last) {
      return BS_FINISH_DONE;
    }
    if (flush !== Z_NO_FLUSH$2 && flush !== Z_FINISH$3 && s.strm.avail_in === 0 && s.strstart === s.block_start) {
      return BS_BLOCK_DONE;
    }
    have = s.window_size - s.strstart;
    if (s.strm.avail_in > have && s.block_start >= s.w_size) {
      s.block_start -= s.w_size;
      s.strstart -= s.w_size;
      s.window.set(s.window.subarray(s.w_size, s.w_size + s.strstart), 0);
      if (s.matches < 2) {
        s.matches++;
      }
      have += s.w_size;
      if (s.insert > s.strstart) {
        s.insert = s.strstart;
      }
    }
    if (have > s.strm.avail_in) {
      have = s.strm.avail_in;
    }
    if (have) {
      read_buf(s.strm, s.window, s.strstart, have);
      s.strstart += have;
      s.insert += have > s.w_size - s.insert ? s.w_size - s.insert : have;
    }
    if (s.high_water < s.strstart) {
      s.high_water = s.strstart;
    }
    have = s.bi_valid + 42 >> 3;
    have = s.pending_buf_size - have > 65535 ? 65535 : s.pending_buf_size - have;
    min_block = have > s.w_size ? s.w_size : have;
    left = s.strstart - s.block_start;
    if (left >= min_block || (left || flush === Z_FINISH$3) && flush !== Z_NO_FLUSH$2 && s.strm.avail_in === 0 && left <= have) {
      len = left > have ? have : left;
      last = flush === Z_FINISH$3 && s.strm.avail_in === 0 && len === left ? 1 : 0;
      _tr_stored_block(s, s.block_start, len, last);
      s.block_start += len;
      flush_pending(s.strm);
    }
    return last ? BS_FINISH_STARTED : BS_NEED_MORE;
  };
  var deflate_fast = (s, flush) => {
    let hash_head;
    let bflush;
    for (; ; ) {
      if (s.lookahead < MIN_LOOKAHEAD) {
        fill_window(s);
        if (s.lookahead < MIN_LOOKAHEAD && flush === Z_NO_FLUSH$2) {
          return BS_NEED_MORE;
        }
        if (s.lookahead === 0) {
          break;
        }
      }
      hash_head = 0;
      if (s.lookahead >= MIN_MATCH) {
        hash_head = INSERT_STRING(s, s.strstart);
      }
      if (hash_head !== 0 && s.strstart - hash_head <= s.w_size - MIN_LOOKAHEAD) {
        s.match_length = longest_match(s, hash_head);
      }
      if (s.match_length >= MIN_MATCH) {
        bflush = _tr_tally(s, s.strstart - s.match_start, s.match_length - MIN_MATCH);
        s.lookahead -= s.match_length;
        if (s.match_length <= s.max_lazy_match && s.lookahead >= MIN_MATCH) {
          s.match_length--;
          do {
            s.strstart++;
            hash_head = INSERT_STRING(s, s.strstart);
          } while (--s.match_length !== 0);
          s.strstart++;
        } else {
          s.strstart += s.match_length;
          s.match_length = 0;
          if (s.legacy_hash) {
            s.ins_h = s.window[s.strstart];
            s.ins_h = HASH(s, s.ins_h, s.window[s.strstart + 1]);
          }
        }
      } else {
        bflush = _tr_tally(s, 0, s.window[s.strstart]);
        s.lookahead--;
        s.strstart++;
      }
      if (bflush) {
        flush_block_only(s, false);
        if (s.strm.avail_out === 0) {
          return BS_NEED_MORE;
        }
      }
    }
    s.insert = s.strstart < MIN_MATCH - 1 ? s.strstart : MIN_MATCH - 1;
    if (flush === Z_FINISH$3) {
      flush_block_only(s, true);
      if (s.strm.avail_out === 0) {
        return BS_FINISH_STARTED;
      }
      return BS_FINISH_DONE;
    }
    if (s.sym_next) {
      flush_block_only(s, false);
      if (s.strm.avail_out === 0) {
        return BS_NEED_MORE;
      }
    }
    return BS_BLOCK_DONE;
  };
  var deflate_slow = (s, flush) => {
    let hash_head;
    let bflush;
    let max_insert;
    for (; ; ) {
      if (s.lookahead < MIN_LOOKAHEAD) {
        fill_window(s);
        if (s.lookahead < MIN_LOOKAHEAD && flush === Z_NO_FLUSH$2) {
          return BS_NEED_MORE;
        }
        if (s.lookahead === 0) {
          break;
        }
      }
      hash_head = 0;
      if (s.lookahead >= MIN_MATCH) {
        hash_head = INSERT_STRING(s, s.strstart);
      }
      s.prev_length = s.match_length;
      s.prev_match = s.match_start;
      s.match_length = MIN_MATCH - 1;
      if (hash_head !== 0 && s.prev_length < s.max_lazy_match && s.strstart - hash_head <= s.w_size - MIN_LOOKAHEAD) {
        s.match_length = longest_match(s, hash_head);
        if (s.match_length <= 5 && (s.strategy === Z_FILTERED || s.match_length === MIN_MATCH && s.strstart - s.match_start > 4096)) {
          s.match_length = MIN_MATCH - 1;
        }
      }
      if (s.prev_length >= MIN_MATCH && s.match_length <= s.prev_length) {
        max_insert = s.strstart + s.lookahead - MIN_MATCH;
        bflush = _tr_tally(s, s.strstart - 1 - s.prev_match, s.prev_length - MIN_MATCH);
        s.lookahead -= s.prev_length - 1;
        s.prev_length -= 2;
        do {
          if (++s.strstart <= max_insert) {
            hash_head = INSERT_STRING(s, s.strstart);
          }
        } while (--s.prev_length !== 0);
        s.match_available = 0;
        s.match_length = MIN_MATCH - 1;
        s.strstart++;
        if (bflush) {
          flush_block_only(s, false);
          if (s.strm.avail_out === 0) {
            return BS_NEED_MORE;
          }
        }
      } else if (s.match_available) {
        bflush = _tr_tally(s, 0, s.window[s.strstart - 1]);
        if (bflush) {
          flush_block_only(s, false);
        }
        s.strstart++;
        s.lookahead--;
        if (s.strm.avail_out === 0) {
          return BS_NEED_MORE;
        }
      } else {
        s.match_available = 1;
        s.strstart++;
        s.lookahead--;
      }
    }
    if (s.match_available) {
      bflush = _tr_tally(s, 0, s.window[s.strstart - 1]);
      s.match_available = 0;
    }
    s.insert = s.strstart < MIN_MATCH - 1 ? s.strstart : MIN_MATCH - 1;
    if (flush === Z_FINISH$3) {
      flush_block_only(s, true);
      if (s.strm.avail_out === 0) {
        return BS_FINISH_STARTED;
      }
      return BS_FINISH_DONE;
    }
    if (s.sym_next) {
      flush_block_only(s, false);
      if (s.strm.avail_out === 0) {
        return BS_NEED_MORE;
      }
    }
    return BS_BLOCK_DONE;
  };
  var deflate_rle = (s, flush) => {
    let bflush;
    let prev;
    let scan, strend;
    const _win = s.window;
    for (; ; ) {
      if (s.lookahead <= MAX_MATCH) {
        fill_window(s);
        if (s.lookahead <= MAX_MATCH && flush === Z_NO_FLUSH$2) {
          return BS_NEED_MORE;
        }
        if (s.lookahead === 0) {
          break;
        }
      }
      s.match_length = 0;
      if (s.lookahead >= MIN_MATCH && s.strstart > 0) {
        scan = s.strstart - 1;
        prev = _win[scan];
        if (prev === _win[++scan] && prev === _win[++scan] && prev === _win[++scan]) {
          strend = s.strstart + MAX_MATCH;
          do {
          } while (prev === _win[++scan] && prev === _win[++scan] && prev === _win[++scan] && prev === _win[++scan] && prev === _win[++scan] && prev === _win[++scan] && prev === _win[++scan] && prev === _win[++scan] && scan < strend);
          s.match_length = MAX_MATCH - (strend - scan);
          if (s.match_length > s.lookahead) {
            s.match_length = s.lookahead;
          }
        }
      }
      if (s.match_length >= MIN_MATCH) {
        bflush = _tr_tally(s, 1, s.match_length - MIN_MATCH);
        s.lookahead -= s.match_length;
        s.strstart += s.match_length;
        s.match_length = 0;
      } else {
        bflush = _tr_tally(s, 0, s.window[s.strstart]);
        s.lookahead--;
        s.strstart++;
      }
      if (bflush) {
        flush_block_only(s, false);
        if (s.strm.avail_out === 0) {
          return BS_NEED_MORE;
        }
      }
    }
    s.insert = 0;
    if (flush === Z_FINISH$3) {
      flush_block_only(s, true);
      if (s.strm.avail_out === 0) {
        return BS_FINISH_STARTED;
      }
      return BS_FINISH_DONE;
    }
    if (s.sym_next) {
      flush_block_only(s, false);
      if (s.strm.avail_out === 0) {
        return BS_NEED_MORE;
      }
    }
    return BS_BLOCK_DONE;
  };
  var deflate_huff = (s, flush) => {
    let bflush;
    for (; ; ) {
      if (s.lookahead === 0) {
        fill_window(s);
        if (s.lookahead === 0) {
          if (flush === Z_NO_FLUSH$2) {
            return BS_NEED_MORE;
          }
          break;
        }
      }
      s.match_length = 0;
      bflush = _tr_tally(s, 0, s.window[s.strstart]);
      s.lookahead--;
      s.strstart++;
      if (bflush) {
        flush_block_only(s, false);
        if (s.strm.avail_out === 0) {
          return BS_NEED_MORE;
        }
      }
    }
    s.insert = 0;
    if (flush === Z_FINISH$3) {
      flush_block_only(s, true);
      if (s.strm.avail_out === 0) {
        return BS_FINISH_STARTED;
      }
      return BS_FINISH_DONE;
    }
    if (s.sym_next) {
      flush_block_only(s, false);
      if (s.strm.avail_out === 0) {
        return BS_NEED_MORE;
      }
    }
    return BS_BLOCK_DONE;
  };
  function Config(good_length, max_lazy, nice_length, max_chain, func) {
    this.good_length = good_length;
    this.max_lazy = max_lazy;
    this.nice_length = nice_length;
    this.max_chain = max_chain;
    this.func = func;
  }
  var configuration_table = [
    /*      good lazy nice chain */
    new Config(0, 0, 0, 0, deflate_stored),
    /* 0 store only */
    new Config(4, 4, 8, 4, deflate_fast),
    /* 1 max speed, no lazy matches */
    new Config(4, 5, 16, 8, deflate_fast),
    /* 2 */
    new Config(4, 6, 32, 32, deflate_fast),
    /* 3 */
    new Config(4, 4, 16, 16, deflate_slow),
    /* 4 lazy matches */
    new Config(8, 16, 32, 32, deflate_slow),
    /* 5 */
    new Config(8, 16, 128, 128, deflate_slow),
    /* 6 */
    new Config(8, 32, 128, 256, deflate_slow),
    /* 7 */
    new Config(32, 128, 258, 1024, deflate_slow),
    /* 8 */
    new Config(32, 258, 258, 4096, deflate_slow)
    /* 9 max compression */
  ];
  var lm_init = (s) => {
    s.window_size = 2 * s.w_size;
    zero(s.head);
    s.max_lazy_match = configuration_table[s.level].max_lazy;
    s.good_match = configuration_table[s.level].good_length;
    s.nice_match = configuration_table[s.level].nice_length;
    s.max_chain_length = configuration_table[s.level].max_chain;
    s.strstart = 0;
    s.block_start = 0;
    s.lookahead = 0;
    s.insert = 0;
    s.match_length = s.prev_length = MIN_MATCH - 1;
    s.match_available = 0;
    s.ins_h = 0;
  };
  function DeflateState() {
    this.strm = null;
    this.status = 0;
    this.pending_buf = null;
    this.pending_buf_size = 0;
    this.pending_out = 0;
    this.pending = 0;
    this.wrap = 0;
    this.gzhead = null;
    this.gzindex = 0;
    this.method = Z_DEFLATED$2;
    this.last_flush = -1;
    this.w_size = 0;
    this.w_bits = 0;
    this.w_mask = 0;
    this.window = null;
    this.window_size = 0;
    this.prev = null;
    this.head = null;
    this.ins_h = 0;
    this.legacy_hash = 0;
    this.hash_size = 0;
    this.hash_bits = 0;
    this.hash_mask = 0;
    this.hash_shift = 0;
    this.block_start = 0;
    this.match_length = 0;
    this.prev_match = 0;
    this.match_available = 0;
    this.strstart = 0;
    this.match_start = 0;
    this.lookahead = 0;
    this.prev_length = 0;
    this.max_chain_length = 0;
    this.max_lazy_match = 0;
    this.level = 0;
    this.strategy = 0;
    this.good_match = 0;
    this.nice_match = 0;
    this.dyn_ltree = new Uint16Array(HEAP_SIZE * 2);
    this.dyn_dtree = new Uint16Array((2 * D_CODES + 1) * 2);
    this.bl_tree = new Uint16Array((2 * BL_CODES + 1) * 2);
    zero(this.dyn_ltree);
    zero(this.dyn_dtree);
    zero(this.bl_tree);
    this.l_desc = null;
    this.d_desc = null;
    this.bl_desc = null;
    this.bl_count = new Uint16Array(MAX_BITS + 1);
    this.heap = new Uint16Array(2 * L_CODES + 1);
    zero(this.heap);
    this.heap_len = 0;
    this.heap_max = 0;
    this.depth = new Uint16Array(2 * L_CODES + 1);
    zero(this.depth);
    this.sym_buf = 0;
    this.lit_bufsize = 0;
    this.sym_next = 0;
    this.sym_end = 0;
    this.opt_len = 0;
    this.static_len = 0;
    this.matches = 0;
    this.insert = 0;
    this.bi_buf = 0;
    this.bi_valid = 0;
  }
  var deflateStateCheck = (strm) => {
    if (!strm) {
      return 1;
    }
    const s = strm.state;
    if (!s || s.strm !== strm || s.status !== INIT_STATE && //#ifdef GZIP
    s.status !== GZIP_STATE && //#endif
    s.status !== EXTRA_STATE && s.status !== NAME_STATE && s.status !== COMMENT_STATE && s.status !== HCRC_STATE && s.status !== BUSY_STATE && s.status !== FINISH_STATE) {
      return 1;
    }
    return 0;
  };
  var deflateResetKeep = (strm) => {
    if (deflateStateCheck(strm)) {
      return err(strm, Z_STREAM_ERROR$2);
    }
    strm.total_in = strm.total_out = 0;
    strm.data_type = Z_UNKNOWN;
    const s = strm.state;
    s.pending = 0;
    s.pending_out = 0;
    if (s.wrap < 0) {
      s.wrap = -s.wrap;
    }
    s.status = //#ifdef GZIP
    s.wrap === 2 ? GZIP_STATE : (
      //#endif
      s.wrap ? INIT_STATE : BUSY_STATE
    );
    strm.adler = s.wrap === 2 ? 0 : 1;
    s.last_flush = -2;
    _tr_init(s);
    return Z_OK$3;
  };
  var deflateReset = (strm) => {
    const ret2 = deflateResetKeep(strm);
    if (ret2 === Z_OK$3) {
      lm_init(strm.state);
    }
    return ret2;
  };
  var deflateSetHeader = (strm, head) => {
    if (deflateStateCheck(strm) || strm.state.wrap !== 2) {
      return Z_STREAM_ERROR$2;
    }
    strm.state.gzhead = head;
    return Z_OK$3;
  };
  var deflateInit2 = (strm, level, method, windowBits, memLevel, strategy, legacyHash) => {
    if (!strm) {
      return Z_STREAM_ERROR$2;
    }
    let wrap = 1;
    if (level === Z_DEFAULT_COMPRESSION$1) {
      level = 6;
    }
    if (windowBits < 0) {
      wrap = 0;
      windowBits = -windowBits;
    } else if (windowBits > 15) {
      wrap = 2;
      windowBits -= 16;
    }
    if (memLevel < 1 || memLevel > MAX_MEM_LEVEL || method !== Z_DEFLATED$2 || windowBits < 8 || windowBits > 15 || level < 0 || level > 9 || strategy < 0 || strategy > Z_FIXED || windowBits === 8 && wrap !== 1) {
      return err(strm, Z_STREAM_ERROR$2);
    }
    if (windowBits === 8) {
      windowBits = 9;
    }
    const s = new DeflateState();
    strm.state = s;
    s.strm = strm;
    s.status = INIT_STATE;
    s.wrap = wrap;
    s.gzhead = null;
    s.w_bits = windowBits;
    s.w_size = 1 << s.w_bits;
    s.w_mask = s.w_size - 1;
    s.legacy_hash = legacyHash ? 1 : 0;
    s.hash_bits = memLevel + 7;
    if (!s.legacy_hash && s.hash_bits < 15) {
      s.hash_bits = 15;
    }
    s.hash_size = 1 << s.hash_bits;
    s.hash_mask = s.hash_size - 1;
    s.hash_shift = ~~((s.hash_bits + MIN_MATCH - 1) / MIN_MATCH);
    s.window = new Uint8Array(s.w_size * 2);
    s.head = new Uint16Array(s.hash_size);
    s.prev = new Uint16Array(s.w_size);
    s.lit_bufsize = 1 << memLevel + 6;
    s.pending_buf_size = s.lit_bufsize * 4;
    s.pending_buf = new Uint8Array(s.pending_buf_size);
    s.sym_buf = s.lit_bufsize;
    s.sym_end = (s.lit_bufsize - 1) * 3;
    s.level = level;
    s.strategy = strategy;
    s.method = method;
    return deflateReset(strm);
  };
  var deflateInit = (strm, level) => {
    return deflateInit2(strm, level, Z_DEFLATED$2, MAX_WBITS$1, DEF_MEM_LEVEL, Z_DEFAULT_STRATEGY$1);
  };
  var deflate$2 = (strm, flush) => {
    if (deflateStateCheck(strm) || flush > Z_BLOCK$1 || flush < 0) {
      return strm ? err(strm, Z_STREAM_ERROR$2) : Z_STREAM_ERROR$2;
    }
    const s = strm.state;
    if (!strm.output || strm.avail_in !== 0 && !strm.input || s.status === FINISH_STATE && flush !== Z_FINISH$3) {
      return err(strm, strm.avail_out === 0 ? Z_BUF_ERROR$2 : Z_STREAM_ERROR$2);
    }
    const old_flush = s.last_flush;
    s.last_flush = flush;
    if (s.pending !== 0) {
      flush_pending(strm);
      if (strm.avail_out === 0) {
        s.last_flush = -1;
        return Z_OK$3;
      }
    } else if (strm.avail_in === 0 && rank(flush) <= rank(old_flush) && flush !== Z_FINISH$3) {
      return err(strm, Z_BUF_ERROR$2);
    }
    if (s.status === FINISH_STATE && strm.avail_in !== 0) {
      return err(strm, Z_BUF_ERROR$2);
    }
    if (s.status === INIT_STATE && s.wrap === 0) {
      s.status = BUSY_STATE;
    }
    if (s.status === INIT_STATE) {
      let header = Z_DEFLATED$2 + (s.w_bits - 8 << 4) << 8;
      let level_flags = -1;
      if (s.strategy >= Z_HUFFMAN_ONLY || s.level < 2) {
        level_flags = 0;
      } else if (s.level < 6) {
        level_flags = 1;
      } else if (s.level === 6) {
        level_flags = 2;
      } else {
        level_flags = 3;
      }
      header |= level_flags << 6;
      if (s.strstart !== 0) {
        header |= PRESET_DICT;
      }
      header += 31 - header % 31;
      putShortMSB(s, header);
      if (s.strstart !== 0) {
        putShortMSB(s, strm.adler >>> 16);
        putShortMSB(s, strm.adler & 65535);
      }
      strm.adler = 1;
      s.status = BUSY_STATE;
      flush_pending(strm);
      if (s.pending !== 0) {
        s.last_flush = -1;
        return Z_OK$3;
      }
    }
    if (s.status === GZIP_STATE) {
      strm.adler = 0;
      put_byte(s, 31);
      put_byte(s, 139);
      put_byte(s, 8);
      if (!s.gzhead) {
        put_byte(s, 0);
        put_byte(s, 0);
        put_byte(s, 0);
        put_byte(s, 0);
        put_byte(s, 0);
        put_byte(s, s.level === 9 ? 2 : s.strategy >= Z_HUFFMAN_ONLY || s.level < 2 ? 4 : 0);
        put_byte(s, OS_CODE);
        s.status = BUSY_STATE;
        flush_pending(strm);
        if (s.pending !== 0) {
          s.last_flush = -1;
          return Z_OK$3;
        }
      } else {
        put_byte(
          s,
          (s.gzhead.text ? 1 : 0) + (s.gzhead.hcrc ? 2 : 0) + (!s.gzhead.extra ? 0 : 4) + (!s.gzhead.name ? 0 : 8) + (!s.gzhead.comment ? 0 : 16)
        );
        put_byte(s, s.gzhead.time & 255);
        put_byte(s, s.gzhead.time >> 8 & 255);
        put_byte(s, s.gzhead.time >> 16 & 255);
        put_byte(s, s.gzhead.time >> 24 & 255);
        put_byte(s, s.level === 9 ? 2 : s.strategy >= Z_HUFFMAN_ONLY || s.level < 2 ? 4 : 0);
        put_byte(s, s.gzhead.os & 255);
        if (s.gzhead.extra && s.gzhead.extra.length) {
          put_byte(s, s.gzhead.extra.length & 255);
          put_byte(s, s.gzhead.extra.length >> 8 & 255);
        }
        if (s.gzhead.hcrc) {
          strm.adler = crc32_1(strm.adler, s.pending_buf, s.pending, 0);
        }
        s.gzindex = 0;
        s.status = EXTRA_STATE;
      }
    }
    if (s.status === EXTRA_STATE) {
      if (s.gzhead.extra) {
        let beg = s.pending;
        let left = (s.gzhead.extra.length & 65535) - s.gzindex;
        while (s.pending + left > s.pending_buf_size) {
          let copy = s.pending_buf_size - s.pending;
          s.pending_buf.set(s.gzhead.extra.subarray(s.gzindex, s.gzindex + copy), s.pending);
          s.pending = s.pending_buf_size;
          if (s.gzhead.hcrc && s.pending > beg) {
            strm.adler = crc32_1(strm.adler, s.pending_buf, s.pending - beg, beg);
          }
          s.gzindex += copy;
          flush_pending(strm);
          if (s.pending !== 0) {
            s.last_flush = -1;
            return Z_OK$3;
          }
          beg = 0;
          left -= copy;
        }
        let gzhead_extra = new Uint8Array(s.gzhead.extra);
        s.pending_buf.set(gzhead_extra.subarray(s.gzindex, s.gzindex + left), s.pending);
        s.pending += left;
        if (s.gzhead.hcrc && s.pending > beg) {
          strm.adler = crc32_1(strm.adler, s.pending_buf, s.pending - beg, beg);
        }
        s.gzindex = 0;
      }
      s.status = NAME_STATE;
    }
    if (s.status === NAME_STATE) {
      if (s.gzhead.name) {
        let beg = s.pending;
        let val;
        do {
          if (s.pending === s.pending_buf_size) {
            if (s.gzhead.hcrc && s.pending > beg) {
              strm.adler = crc32_1(strm.adler, s.pending_buf, s.pending - beg, beg);
            }
            flush_pending(strm);
            if (s.pending !== 0) {
              s.last_flush = -1;
              return Z_OK$3;
            }
            beg = 0;
          }
          if (s.gzindex < s.gzhead.name.length) {
            val = s.gzhead.name.charCodeAt(s.gzindex++) & 255;
          } else {
            val = 0;
          }
          put_byte(s, val);
        } while (val !== 0);
        if (s.gzhead.hcrc && s.pending > beg) {
          strm.adler = crc32_1(strm.adler, s.pending_buf, s.pending - beg, beg);
        }
        s.gzindex = 0;
      }
      s.status = COMMENT_STATE;
    }
    if (s.status === COMMENT_STATE) {
      if (s.gzhead.comment) {
        let beg = s.pending;
        let val;
        do {
          if (s.pending === s.pending_buf_size) {
            if (s.gzhead.hcrc && s.pending > beg) {
              strm.adler = crc32_1(strm.adler, s.pending_buf, s.pending - beg, beg);
            }
            flush_pending(strm);
            if (s.pending !== 0) {
              s.last_flush = -1;
              return Z_OK$3;
            }
            beg = 0;
          }
          if (s.gzindex < s.gzhead.comment.length) {
            val = s.gzhead.comment.charCodeAt(s.gzindex++) & 255;
          } else {
            val = 0;
          }
          put_byte(s, val);
        } while (val !== 0);
        if (s.gzhead.hcrc && s.pending > beg) {
          strm.adler = crc32_1(strm.adler, s.pending_buf, s.pending - beg, beg);
        }
      }
      s.status = HCRC_STATE;
    }
    if (s.status === HCRC_STATE) {
      if (s.gzhead.hcrc) {
        if (s.pending + 2 > s.pending_buf_size) {
          flush_pending(strm);
          if (s.pending !== 0) {
            s.last_flush = -1;
            return Z_OK$3;
          }
        }
        put_byte(s, strm.adler & 255);
        put_byte(s, strm.adler >> 8 & 255);
        strm.adler = 0;
      }
      s.status = BUSY_STATE;
      flush_pending(strm);
      if (s.pending !== 0) {
        s.last_flush = -1;
        return Z_OK$3;
      }
    }
    if (strm.avail_in !== 0 || s.lookahead !== 0 || flush !== Z_NO_FLUSH$2 && s.status !== FINISH_STATE) {
      let bstate = s.level === 0 ? deflate_stored(s, flush) : s.strategy === Z_HUFFMAN_ONLY ? deflate_huff(s, flush) : s.strategy === Z_RLE ? deflate_rle(s, flush) : configuration_table[s.level].func(s, flush);
      if (bstate === BS_FINISH_STARTED || bstate === BS_FINISH_DONE) {
        s.status = FINISH_STATE;
      }
      if (bstate === BS_NEED_MORE || bstate === BS_FINISH_STARTED) {
        if (strm.avail_out === 0) {
          s.last_flush = -1;
        }
        return Z_OK$3;
      }
      if (bstate === BS_BLOCK_DONE) {
        if (flush === Z_PARTIAL_FLUSH) {
          _tr_align(s);
        } else if (flush !== Z_BLOCK$1) {
          _tr_stored_block(s, 0, 0, false);
          if (flush === Z_FULL_FLUSH$1) {
            zero(s.head);
            if (s.lookahead === 0) {
              s.strstart = 0;
              s.block_start = 0;
              s.insert = 0;
            }
          }
        }
        flush_pending(strm);
        if (strm.avail_out === 0) {
          s.last_flush = -1;
          return Z_OK$3;
        }
      }
    }
    if (flush !== Z_FINISH$3) {
      return Z_OK$3;
    }
    if (s.wrap <= 0) {
      return Z_STREAM_END$3;
    }
    if (s.wrap === 2) {
      put_byte(s, strm.adler & 255);
      put_byte(s, strm.adler >> 8 & 255);
      put_byte(s, strm.adler >> 16 & 255);
      put_byte(s, strm.adler >> 24 & 255);
      put_byte(s, strm.total_in & 255);
      put_byte(s, strm.total_in >> 8 & 255);
      put_byte(s, strm.total_in >> 16 & 255);
      put_byte(s, strm.total_in >> 24 & 255);
    } else {
      putShortMSB(s, strm.adler >>> 16);
      putShortMSB(s, strm.adler & 65535);
    }
    flush_pending(strm);
    if (s.wrap > 0) {
      s.wrap = -s.wrap;
    }
    return s.pending !== 0 ? Z_OK$3 : Z_STREAM_END$3;
  };
  var deflateEnd = (strm) => {
    if (deflateStateCheck(strm)) {
      return Z_STREAM_ERROR$2;
    }
    const status = strm.state.status;
    strm.state = null;
    return status === BUSY_STATE ? err(strm, Z_DATA_ERROR$2) : Z_OK$3;
  };
  var deflateSetDictionary = (strm, dictionary) => {
    let dictLength = dictionary.length;
    if (deflateStateCheck(strm)) {
      return Z_STREAM_ERROR$2;
    }
    const s = strm.state;
    const wrap = s.wrap;
    if (wrap === 2 || wrap === 1 && s.status !== INIT_STATE || s.lookahead) {
      return Z_STREAM_ERROR$2;
    }
    if (wrap === 1) {
      strm.adler = adler32_1(strm.adler, dictionary, dictLength, 0);
    }
    s.wrap = 0;
    if (dictLength >= s.w_size) {
      if (wrap === 0) {
        zero(s.head);
        s.strstart = 0;
        s.block_start = 0;
        s.insert = 0;
      }
      let tmpDict = new Uint8Array(s.w_size);
      tmpDict.set(dictionary.subarray(dictLength - s.w_size, dictLength), 0);
      dictionary = tmpDict;
      dictLength = s.w_size;
    }
    const avail = strm.avail_in;
    const next = strm.next_in;
    const input = strm.input;
    strm.avail_in = dictLength;
    strm.next_in = 0;
    strm.input = dictionary;
    fill_window(s);
    while (s.lookahead >= MIN_MATCH) {
      let str = s.strstart;
      let n = s.lookahead - (MIN_MATCH - 1);
      do {
        INSERT_STRING(s, str);
        str++;
      } while (--n);
      s.strstart = str;
      s.lookahead = MIN_MATCH - 1;
      fill_window(s);
    }
    s.strstart += s.lookahead;
    s.block_start = s.strstart;
    s.insert = s.lookahead;
    s.lookahead = 0;
    s.match_length = s.prev_length = MIN_MATCH - 1;
    s.match_available = 0;
    strm.next_in = next;
    strm.input = input;
    strm.avail_in = avail;
    s.wrap = wrap;
    return Z_OK$3;
  };
  var deflateInit_1 = deflateInit;
  var deflateInit2_1 = deflateInit2;
  var deflateReset_1 = deflateReset;
  var deflateResetKeep_1 = deflateResetKeep;
  var deflateSetHeader_1 = deflateSetHeader;
  var deflate_2$1 = deflate$2;
  var deflateEnd_1 = deflateEnd;
  var deflateSetDictionary_1 = deflateSetDictionary;
  var deflateInfo = "pako deflate (from Nodeca project)";
  var deflate_1$2 = {
    deflateInit: deflateInit_1,
    deflateInit2: deflateInit2_1,
    deflateReset: deflateReset_1,
    deflateResetKeep: deflateResetKeep_1,
    deflateSetHeader: deflateSetHeader_1,
    deflate: deflate_2$1,
    deflateEnd: deflateEnd_1,
    deflateSetDictionary: deflateSetDictionary_1,
    deflateInfo
  };
  var _has = (obj2, key) => {
    return Object.prototype.hasOwnProperty.call(obj2, key);
  };
  var assign = function(obj2) {
    const sources = Array.prototype.slice.call(arguments, 1);
    while (sources.length) {
      const source = sources.shift();
      if (!source) {
        continue;
      }
      if (typeof source !== "object") {
        throw new TypeError(source + "must be non-object");
      }
      for (const p in source) {
        if (_has(source, p)) {
          obj2[p] = source[p];
        }
      }
    }
    return obj2;
  };
  var flattenChunks = (chunks) => {
    let len = 0;
    for (let i = 0, l = chunks.length; i < l; i++) {
      len += chunks[i].length;
    }
    const result = new Uint8Array(len);
    for (let i = 0, pos = 0, l = chunks.length; i < l; i++) {
      let chunk = chunks[i];
      result.set(chunk, pos);
      pos += chunk.length;
    }
    return result;
  };
  var common = {
    assign,
    flattenChunks
  };
  var STR_APPLY_UIA_OK = true;
  try {
    String.fromCharCode.apply(null, new Uint8Array(1));
  } catch (__) {
    STR_APPLY_UIA_OK = false;
  }
  var _utf8len = new Uint8Array(256);
  for (let q = 0; q < 256; q++) {
    _utf8len[q] = q >= 252 ? 6 : q >= 248 ? 5 : q >= 240 ? 4 : q >= 224 ? 3 : q >= 192 ? 2 : 1;
  }
  _utf8len[254] = _utf8len[255] = 1;
  var string2buf = (str) => {
    if (typeof TextEncoder === "function" && TextEncoder.prototype.encode) {
      return new TextEncoder().encode(str);
    }
    let buf, c, c2, m_pos, i, str_len = str.length, buf_len = 0;
    for (m_pos = 0; m_pos < str_len; m_pos++) {
      c = str.charCodeAt(m_pos);
      if ((c & 64512) === 55296 && m_pos + 1 < str_len) {
        c2 = str.charCodeAt(m_pos + 1);
        if ((c2 & 64512) === 56320) {
          c = 65536 + (c - 55296 << 10) + (c2 - 56320);
          m_pos++;
        }
      }
      buf_len += c < 128 ? 1 : c < 2048 ? 2 : c < 65536 ? 3 : 4;
    }
    buf = new Uint8Array(buf_len);
    for (i = 0, m_pos = 0; i < buf_len; m_pos++) {
      c = str.charCodeAt(m_pos);
      if ((c & 64512) === 55296 && m_pos + 1 < str_len) {
        c2 = str.charCodeAt(m_pos + 1);
        if ((c2 & 64512) === 56320) {
          c = 65536 + (c - 55296 << 10) + (c2 - 56320);
          m_pos++;
        }
      }
      if (c < 128) {
        buf[i++] = c;
      } else if (c < 2048) {
        buf[i++] = 192 | c >>> 6;
        buf[i++] = 128 | c & 63;
      } else if (c < 65536) {
        buf[i++] = 224 | c >>> 12;
        buf[i++] = 128 | c >>> 6 & 63;
        buf[i++] = 128 | c & 63;
      } else {
        buf[i++] = 240 | c >>> 18;
        buf[i++] = 128 | c >>> 12 & 63;
        buf[i++] = 128 | c >>> 6 & 63;
        buf[i++] = 128 | c & 63;
      }
    }
    return buf;
  };
  var buf2binstring = (buf, len) => {
    if (len < 65534) {
      if (buf.subarray && STR_APPLY_UIA_OK) {
        return String.fromCharCode.apply(null, buf.length === len ? buf : buf.subarray(0, len));
      }
    }
    let result = "";
    for (let i = 0; i < len; i++) {
      result += String.fromCharCode(buf[i]);
    }
    return result;
  };
  var buf2string = (buf, max) => {
    const len = max || buf.length;
    if (typeof TextDecoder === "function" && TextDecoder.prototype.decode) {
      return new TextDecoder().decode(buf.subarray(0, max));
    }
    let i, out;
    const utf16buf = new Array(len * 2);
    for (out = 0, i = 0; i < len; ) {
      let c = buf[i++];
      if (c < 128) {
        utf16buf[out++] = c;
        continue;
      }
      let c_len = _utf8len[c];
      if (c_len > 4) {
        utf16buf[out++] = 65533;
        i += c_len - 1;
        continue;
      }
      c &= c_len === 2 ? 31 : c_len === 3 ? 15 : 7;
      while (c_len > 1 && i < len) {
        c = c << 6 | buf[i++] & 63;
        c_len--;
      }
      if (c_len > 1) {
        utf16buf[out++] = 65533;
        continue;
      }
      if (c < 65536) {
        utf16buf[out++] = c;
      } else {
        c -= 65536;
        utf16buf[out++] = 55296 | c >> 10 & 1023;
        utf16buf[out++] = 56320 | c & 1023;
      }
    }
    return buf2binstring(utf16buf, out);
  };
  var utf8border = (buf, max) => {
    max = max || buf.length;
    if (max > buf.length) {
      max = buf.length;
    }
    let pos = max - 1;
    while (pos >= 0 && (buf[pos] & 192) === 128) {
      pos--;
    }
    if (pos < 0) {
      return max;
    }
    if (pos === 0) {
      return max;
    }
    return pos + _utf8len[buf[pos]] > max ? pos : max;
  };
  var strings = {
    string2buf,
    buf2string,
    utf8border
  };
  function ZStream() {
    this.input = null;
    this.next_in = 0;
    this.avail_in = 0;
    this.total_in = 0;
    this.output = null;
    this.next_out = 0;
    this.avail_out = 0;
    this.total_out = 0;
    this.msg = "";
    this.state = null;
    this.data_type = 2;
    this.adler = 0;
  }
  var zstream = ZStream;
  var toString$1 = Object.prototype.toString;
  var {
    Z_NO_FLUSH: Z_NO_FLUSH$1,
    Z_SYNC_FLUSH,
    Z_FULL_FLUSH,
    Z_FINISH: Z_FINISH$2,
    Z_OK: Z_OK$2,
    Z_STREAM_END: Z_STREAM_END$2,
    Z_DEFAULT_COMPRESSION,
    Z_DEFAULT_STRATEGY,
    Z_DEFLATED: Z_DEFLATED$1
  } = constants$2;
  var defaultOptions$1 = {
    level: Z_DEFAULT_COMPRESSION,
    method: Z_DEFLATED$1,
    chunkSize: 16384,
    windowBits: 15,
    memLevel: 8,
    strategy: Z_DEFAULT_STRATEGY,
    legacyHash: true
  };
  function Deflate$1(options) {
    this.options = common.assign({}, defaultOptions$1, options || {});
    let opt = this.options;
    if (opt.raw && opt.windowBits > 0) {
      opt.windowBits = -opt.windowBits;
    } else if (opt.gzip && opt.windowBits > 0 && opt.windowBits < 16) {
      opt.windowBits += 16;
    }
    this.err = 0;
    this.msg = "";
    this.ended = false;
    this.chunks = [];
    this.strm = new zstream();
    this.strm.avail_out = 0;
    let status = deflate_1$2.deflateInit2(
      this.strm,
      opt.level,
      opt.method,
      opt.windowBits,
      opt.memLevel,
      opt.strategy,
      opt.legacyHash
    );
    if (status !== Z_OK$2) {
      throw new Error(messages[status]);
    }
    if (opt.header) {
      deflate_1$2.deflateSetHeader(this.strm, opt.header);
    }
    if (opt.dictionary) {
      let dict;
      if (typeof opt.dictionary === "string") {
        dict = strings.string2buf(opt.dictionary);
      } else if (toString$1.call(opt.dictionary) === "[object ArrayBuffer]") {
        dict = new Uint8Array(opt.dictionary);
      } else {
        dict = opt.dictionary;
      }
      status = deflate_1$2.deflateSetDictionary(this.strm, dict);
      if (status !== Z_OK$2) {
        throw new Error(messages[status]);
      }
      this._dict_set = true;
    }
  }
  Deflate$1.prototype.push = function(data, flush_mode) {
    const strm = this.strm;
    const chunkSize = this.options.chunkSize;
    let status, _flush_mode;
    if (this.ended) {
      return false;
    }
    if (flush_mode === ~~flush_mode) _flush_mode = flush_mode;
    else _flush_mode = flush_mode === true ? Z_FINISH$2 : Z_NO_FLUSH$1;
    if (typeof data === "string") {
      strm.input = strings.string2buf(data);
    } else if (toString$1.call(data) === "[object ArrayBuffer]") {
      strm.input = new Uint8Array(data);
    } else {
      strm.input = data;
    }
    strm.next_in = 0;
    strm.avail_in = strm.input.length;
    for (; ; ) {
      if (strm.avail_out === 0) {
        strm.output = new Uint8Array(chunkSize);
        strm.next_out = 0;
        strm.avail_out = chunkSize;
      }
      if ((_flush_mode === Z_SYNC_FLUSH || _flush_mode === Z_FULL_FLUSH) && strm.avail_out <= 6) {
        this.onData(strm.output.subarray(0, strm.next_out));
        strm.avail_out = 0;
        continue;
      }
      status = deflate_1$2.deflate(strm, _flush_mode);
      if (status === Z_STREAM_END$2) {
        if (strm.next_out > 0) {
          this.onData(strm.output.subarray(0, strm.next_out));
        }
        status = deflate_1$2.deflateEnd(this.strm);
        this.onEnd(status);
        this.ended = true;
        return status === Z_OK$2;
      }
      if (strm.avail_out === 0) {
        this.onData(strm.output);
        continue;
      }
      if (_flush_mode > 0 && strm.next_out > 0) {
        this.onData(strm.output.subarray(0, strm.next_out));
        strm.avail_out = 0;
        continue;
      }
      if (strm.avail_in === 0) break;
    }
    return true;
  };
  Deflate$1.prototype.onData = function(chunk) {
    this.chunks.push(chunk);
  };
  Deflate$1.prototype.onEnd = function(status) {
    if (status === Z_OK$2) {
      this.result = common.flattenChunks(this.chunks);
    }
    this.chunks = [];
    this.err = status;
    this.msg = this.strm.msg;
  };
  function deflate$1(input, options) {
    const deflator = new Deflate$1(options);
    deflator.push(input, true);
    if (deflator.err) {
      throw deflator.msg || messages[deflator.err];
    }
    return deflator.result;
  }
  function deflateRaw$1(input, options) {
    options = options || {};
    options.raw = true;
    return deflate$1(input, options);
  }
  function gzip$1(input, options) {
    options = options || {};
    options.gzip = true;
    return deflate$1(input, options);
  }
  var Deflate_1$1 = Deflate$1;
  var deflate_2 = deflate$1;
  var deflateRaw_1$1 = deflateRaw$1;
  var gzip_1$1 = gzip$1;
  var constants$1 = constants$2;
  var deflate_1$1 = {
    Deflate: Deflate_1$1,
    deflate: deflate_2,
    deflateRaw: deflateRaw_1$1,
    gzip: gzip_1$1,
    constants: constants$1
  };
  var BAD$1 = 16209;
  var TYPE$1 = 16191;
  var inffast = function inflate_fast(strm, start) {
    let _in;
    let last;
    let _out;
    let beg;
    let end;
    let dmax;
    let wsize;
    let whave;
    let wnext;
    let s_window;
    let hold;
    let bits;
    let lcode;
    let dcode;
    let lmask;
    let dmask;
    let here;
    let op;
    let len;
    let dist;
    let from;
    let from_source;
    let input, output;
    const state = strm.state;
    _in = strm.next_in;
    input = strm.input;
    last = _in + (strm.avail_in - 5);
    _out = strm.next_out;
    output = strm.output;
    beg = _out - (start - strm.avail_out);
    end = _out + (strm.avail_out - 257);
    dmax = state.dmax;
    wsize = state.wsize;
    whave = state.whave;
    wnext = state.wnext;
    s_window = state.window;
    hold = state.hold;
    bits = state.bits;
    lcode = state.lencode;
    dcode = state.distcode;
    lmask = (1 << state.lenbits) - 1;
    dmask = (1 << state.distbits) - 1;
    top:
      do {
        if (bits < 15) {
          hold += input[_in++] << bits;
          bits += 8;
          hold += input[_in++] << bits;
          bits += 8;
        }
        here = lcode[hold & lmask];
        dolen:
          for (; ; ) {
            op = here >>> 24;
            hold >>>= op;
            bits -= op;
            op = here >>> 16 & 255;
            if (op === 0) {
              output[_out++] = here & 65535;
            } else if (op & 16) {
              len = here & 65535;
              op &= 15;
              if (op) {
                if (bits < op) {
                  hold += input[_in++] << bits;
                  bits += 8;
                }
                len += hold & (1 << op) - 1;
                hold >>>= op;
                bits -= op;
              }
              if (bits < 15) {
                hold += input[_in++] << bits;
                bits += 8;
                hold += input[_in++] << bits;
                bits += 8;
              }
              here = dcode[hold & dmask];
              dodist:
                for (; ; ) {
                  op = here >>> 24;
                  hold >>>= op;
                  bits -= op;
                  op = here >>> 16 & 255;
                  if (op & 16) {
                    dist = here & 65535;
                    op &= 15;
                    if (bits < op) {
                      hold += input[_in++] << bits;
                      bits += 8;
                      if (bits < op) {
                        hold += input[_in++] << bits;
                        bits += 8;
                      }
                    }
                    dist += hold & (1 << op) - 1;
                    if (dist > dmax) {
                      strm.msg = "invalid distance too far back";
                      state.mode = BAD$1;
                      break top;
                    }
                    hold >>>= op;
                    bits -= op;
                    op = _out - beg;
                    if (dist > op) {
                      op = dist - op;
                      if (op > whave) {
                        if (state.sane) {
                          strm.msg = "invalid distance too far back";
                          state.mode = BAD$1;
                          break top;
                        }
                      }
                      from = 0;
                      from_source = s_window;
                      if (wnext === 0) {
                        from += wsize - op;
                        if (op < len) {
                          len -= op;
                          do {
                            output[_out++] = s_window[from++];
                          } while (--op);
                          from = _out - dist;
                          from_source = output;
                        }
                      } else if (wnext < op) {
                        from += wsize + wnext - op;
                        op -= wnext;
                        if (op < len) {
                          len -= op;
                          do {
                            output[_out++] = s_window[from++];
                          } while (--op);
                          from = 0;
                          if (wnext < len) {
                            op = wnext;
                            len -= op;
                            do {
                              output[_out++] = s_window[from++];
                            } while (--op);
                            from = _out - dist;
                            from_source = output;
                          }
                        }
                      } else {
                        from += wnext - op;
                        if (op < len) {
                          len -= op;
                          do {
                            output[_out++] = s_window[from++];
                          } while (--op);
                          from = _out - dist;
                          from_source = output;
                        }
                      }
                      while (len > 2) {
                        output[_out++] = from_source[from++];
                        output[_out++] = from_source[from++];
                        output[_out++] = from_source[from++];
                        len -= 3;
                      }
                      if (len) {
                        output[_out++] = from_source[from++];
                        if (len > 1) {
                          output[_out++] = from_source[from++];
                        }
                      }
                    } else {
                      from = _out - dist;
                      do {
                        output[_out++] = output[from++];
                        output[_out++] = output[from++];
                        output[_out++] = output[from++];
                        len -= 3;
                      } while (len > 2);
                      if (len) {
                        output[_out++] = output[from++];
                        if (len > 1) {
                          output[_out++] = output[from++];
                        }
                      }
                    }
                  } else if ((op & 64) === 0) {
                    here = dcode[(here & 65535) + (hold & (1 << op) - 1)];
                    continue dodist;
                  } else {
                    strm.msg = "invalid distance code";
                    state.mode = BAD$1;
                    break top;
                  }
                  break;
                }
            } else if ((op & 64) === 0) {
              here = lcode[(here & 65535) + (hold & (1 << op) - 1)];
              continue dolen;
            } else if (op & 32) {
              state.mode = TYPE$1;
              break top;
            } else {
              strm.msg = "invalid literal/length code";
              state.mode = BAD$1;
              break top;
            }
            break;
          }
      } while (_in < last && _out < end);
    len = bits >> 3;
    _in -= len;
    bits -= len << 3;
    hold &= (1 << bits) - 1;
    strm.next_in = _in;
    strm.next_out = _out;
    strm.avail_in = _in < last ? 5 + (last - _in) : 5 - (_in - last);
    strm.avail_out = _out < end ? 257 + (end - _out) : 257 - (_out - end);
    state.hold = hold;
    state.bits = bits;
    return;
  };
  var MAXBITS = 15;
  var ENOUGH_LENS$1 = 852;
  var ENOUGH_DISTS$1 = 592;
  var CODES$1 = 0;
  var LENS$1 = 1;
  var DISTS$1 = 2;
  var lbase = new Uint16Array([
    /* Length codes 257..285 base */
    3,
    4,
    5,
    6,
    7,
    8,
    9,
    10,
    11,
    13,
    15,
    17,
    19,
    23,
    27,
    31,
    35,
    43,
    51,
    59,
    67,
    83,
    99,
    115,
    131,
    163,
    195,
    227,
    258,
    0,
    0
  ]);
  var lext = new Uint8Array([
    /* Length codes 257..285 extra */
    16,
    16,
    16,
    16,
    16,
    16,
    16,
    16,
    17,
    17,
    17,
    17,
    18,
    18,
    18,
    18,
    19,
    19,
    19,
    19,
    20,
    20,
    20,
    20,
    21,
    21,
    21,
    21,
    16,
    199,
    75
  ]);
  var dbase = new Uint16Array([
    /* Distance codes 0..29 base */
    1,
    2,
    3,
    4,
    5,
    7,
    9,
    13,
    17,
    25,
    33,
    49,
    65,
    97,
    129,
    193,
    257,
    385,
    513,
    769,
    1025,
    1537,
    2049,
    3073,
    4097,
    6145,
    8193,
    12289,
    16385,
    24577,
    0,
    0
  ]);
  var dext = new Uint8Array([
    /* Distance codes 0..29 extra */
    16,
    16,
    16,
    16,
    17,
    17,
    18,
    18,
    19,
    19,
    20,
    20,
    21,
    21,
    22,
    22,
    23,
    23,
    24,
    24,
    25,
    25,
    26,
    26,
    27,
    27,
    28,
    28,
    29,
    29,
    64,
    64
  ]);
  var inflate_table = (type, lens, lens_index, codes, table, table_index, work, opts) => {
    const bits = opts.bits;
    let len = 0;
    let sym = 0;
    let min = 0, max = 0;
    let root = 0;
    let curr = 0;
    let drop = 0;
    let left = 0;
    let used = 0;
    let huff = 0;
    let incr;
    let fill;
    let low;
    let mask;
    let next;
    let base = null;
    let match;
    const count = new Uint16Array(MAXBITS + 1);
    const offs = new Uint16Array(MAXBITS + 1);
    let extra = null;
    let here_bits, here_op, here_val;
    for (len = 0; len <= MAXBITS; len++) {
      count[len] = 0;
    }
    for (sym = 0; sym < codes; sym++) {
      count[lens[lens_index + sym]]++;
    }
    root = bits;
    for (max = MAXBITS; max >= 1; max--) {
      if (count[max] !== 0) {
        break;
      }
    }
    if (root > max) {
      root = max;
    }
    if (max === 0) {
      table[table_index++] = 1 << 24 | 64 << 16 | 0;
      table[table_index++] = 1 << 24 | 64 << 16 | 0;
      opts.bits = 1;
      return 0;
    }
    for (min = 1; min < max; min++) {
      if (count[min] !== 0) {
        break;
      }
    }
    if (root < min) {
      root = min;
    }
    left = 1;
    for (len = 1; len <= MAXBITS; len++) {
      left <<= 1;
      left -= count[len];
      if (left < 0) {
        return -1;
      }
    }
    if (left > 0 && (type === CODES$1 || max !== 1)) {
      return -1;
    }
    offs[1] = 0;
    for (len = 1; len < MAXBITS; len++) {
      offs[len + 1] = offs[len] + count[len];
    }
    for (sym = 0; sym < codes; sym++) {
      if (lens[lens_index + sym] !== 0) {
        work[offs[lens[lens_index + sym]]++] = sym;
      }
    }
    if (type === CODES$1) {
      base = extra = work;
      match = 20;
    } else if (type === LENS$1) {
      base = lbase;
      extra = lext;
      match = 257;
    } else {
      base = dbase;
      extra = dext;
      match = 0;
    }
    huff = 0;
    sym = 0;
    len = min;
    next = table_index;
    curr = root;
    drop = 0;
    low = -1;
    used = 1 << root;
    mask = used - 1;
    if (type === LENS$1 && used > ENOUGH_LENS$1 || type === DISTS$1 && used > ENOUGH_DISTS$1) {
      return 1;
    }
    for (; ; ) {
      here_bits = len - drop;
      if (work[sym] + 1 < match) {
        here_op = 0;
        here_val = work[sym];
      } else if (work[sym] >= match) {
        here_op = extra[work[sym] - match];
        here_val = base[work[sym] - match];
      } else {
        here_op = 32 + 64;
        here_val = 0;
      }
      incr = 1 << len - drop;
      fill = 1 << curr;
      min = fill;
      do {
        fill -= incr;
        table[next + (huff >> drop) + fill] = here_bits << 24 | here_op << 16 | here_val | 0;
      } while (fill !== 0);
      incr = 1 << len - 1;
      while (huff & incr) {
        incr >>= 1;
      }
      if (incr !== 0) {
        huff &= incr - 1;
        huff += incr;
      } else {
        huff = 0;
      }
      sym++;
      if (--count[len] === 0) {
        if (len === max) {
          break;
        }
        len = lens[lens_index + work[sym]];
      }
      if (len > root && (huff & mask) !== low) {
        if (drop === 0) {
          drop = root;
        }
        next += min;
        curr = len - drop;
        left = 1 << curr;
        while (curr + drop < max) {
          left -= count[curr + drop];
          if (left <= 0) {
            break;
          }
          curr++;
          left <<= 1;
        }
        used += 1 << curr;
        if (type === LENS$1 && used > ENOUGH_LENS$1 || type === DISTS$1 && used > ENOUGH_DISTS$1) {
          return 1;
        }
        low = huff & mask;
        table[low] = root << 24 | curr << 16 | next - table_index | 0;
      }
    }
    if (huff !== 0) {
      table[next + huff] = len - drop << 24 | 64 << 16 | 0;
    }
    opts.bits = root;
    return 0;
  };
  var inftrees = inflate_table;
  var CODES = 0;
  var LENS = 1;
  var DISTS = 2;
  var {
    Z_FINISH: Z_FINISH$1,
    Z_BLOCK,
    Z_TREES,
    Z_OK: Z_OK$1,
    Z_STREAM_END: Z_STREAM_END$1,
    Z_NEED_DICT: Z_NEED_DICT$1,
    Z_STREAM_ERROR: Z_STREAM_ERROR$1,
    Z_DATA_ERROR: Z_DATA_ERROR$1,
    Z_MEM_ERROR: Z_MEM_ERROR$1,
    Z_BUF_ERROR: Z_BUF_ERROR$1,
    Z_DEFLATED
  } = constants$2;
  var HEAD = 16180;
  var FLAGS = 16181;
  var TIME = 16182;
  var OS = 16183;
  var EXLEN = 16184;
  var EXTRA = 16185;
  var NAME = 16186;
  var COMMENT = 16187;
  var HCRC = 16188;
  var DICTID = 16189;
  var DICT = 16190;
  var TYPE = 16191;
  var TYPEDO = 16192;
  var STORED = 16193;
  var COPY_ = 16194;
  var COPY = 16195;
  var TABLE = 16196;
  var LENLENS = 16197;
  var CODELENS = 16198;
  var LEN_ = 16199;
  var LEN = 16200;
  var LENEXT = 16201;
  var DIST = 16202;
  var DISTEXT = 16203;
  var MATCH = 16204;
  var LIT = 16205;
  var CHECK = 16206;
  var LENGTH = 16207;
  var DONE = 16208;
  var BAD = 16209;
  var MEM = 16210;
  var SYNC = 16211;
  var ENOUGH_LENS = 852;
  var ENOUGH_DISTS = 592;
  var MAX_WBITS = 15;
  var DEF_WBITS = MAX_WBITS;
  var zswap32 = (q) => {
    return (q >>> 24 & 255) + (q >>> 8 & 65280) + ((q & 65280) << 8) + ((q & 255) << 24);
  };
  function InflateState() {
    this.strm = null;
    this.mode = 0;
    this.last = false;
    this.wrap = 0;
    this.havedict = false;
    this.flags = 0;
    this.dmax = 0;
    this.check = 0;
    this.total = 0;
    this.head = null;
    this.wbits = 0;
    this.wsize = 0;
    this.whave = 0;
    this.wnext = 0;
    this.window = null;
    this.hold = 0;
    this.bits = 0;
    this.length = 0;
    this.offset = 0;
    this.extra = 0;
    this.lencode = null;
    this.distcode = null;
    this.lenbits = 0;
    this.distbits = 0;
    this.ncode = 0;
    this.nlen = 0;
    this.ndist = 0;
    this.have = 0;
    this.next = null;
    this.lens = new Uint16Array(320);
    this.work = new Uint16Array(288);
    this.lendyn = null;
    this.distdyn = null;
    this.sane = 0;
    this.back = 0;
    this.was = 0;
  }
  var inflateStateCheck = (strm) => {
    if (!strm) {
      return 1;
    }
    const state = strm.state;
    if (!state || state.strm !== strm || state.mode < HEAD || state.mode > SYNC) {
      return 1;
    }
    return 0;
  };
  var inflateResetKeep = (strm) => {
    if (inflateStateCheck(strm)) {
      return Z_STREAM_ERROR$1;
    }
    const state = strm.state;
    strm.total_in = strm.total_out = state.total = 0;
    strm.msg = "";
    if (state.wrap) {
      strm.adler = state.wrap & 1;
    }
    state.mode = HEAD;
    state.last = 0;
    state.havedict = 0;
    state.flags = -1;
    state.dmax = 32768;
    state.head = null;
    state.hold = 0;
    state.bits = 0;
    state.lencode = state.lendyn = new Int32Array(ENOUGH_LENS);
    state.distcode = state.distdyn = new Int32Array(ENOUGH_DISTS);
    state.sane = 1;
    state.back = -1;
    return Z_OK$1;
  };
  var inflateReset = (strm) => {
    if (inflateStateCheck(strm)) {
      return Z_STREAM_ERROR$1;
    }
    const state = strm.state;
    state.wsize = 0;
    state.whave = 0;
    state.wnext = 0;
    return inflateResetKeep(strm);
  };
  var inflateReset2 = (strm, windowBits) => {
    let wrap;
    if (inflateStateCheck(strm)) {
      return Z_STREAM_ERROR$1;
    }
    const state = strm.state;
    if (windowBits < 0) {
      wrap = 0;
      windowBits = -windowBits;
    } else {
      wrap = (windowBits >> 4) + 5;
      if (windowBits < 48) {
        windowBits &= 15;
      }
    }
    if (windowBits && (windowBits < 8 || windowBits > 15)) {
      return Z_STREAM_ERROR$1;
    }
    if (state.window !== null && state.wbits !== windowBits) {
      state.window = null;
    }
    state.wrap = wrap;
    state.wbits = windowBits;
    return inflateReset(strm);
  };
  var inflateInit2 = (strm, windowBits) => {
    if (!strm) {
      return Z_STREAM_ERROR$1;
    }
    const state = new InflateState();
    strm.state = state;
    state.strm = strm;
    state.window = null;
    state.mode = HEAD;
    const ret2 = inflateReset2(strm, windowBits);
    if (ret2 !== Z_OK$1) {
      strm.state = null;
    }
    return ret2;
  };
  var inflateInit = (strm) => {
    return inflateInit2(strm, DEF_WBITS);
  };
  var virgin = true;
  var lenfix;
  var distfix;
  var fixedtables = (state) => {
    if (virgin) {
      lenfix = new Int32Array(512);
      distfix = new Int32Array(32);
      let sym = 0;
      while (sym < 144) {
        state.lens[sym++] = 8;
      }
      while (sym < 256) {
        state.lens[sym++] = 9;
      }
      while (sym < 280) {
        state.lens[sym++] = 7;
      }
      while (sym < 288) {
        state.lens[sym++] = 8;
      }
      inftrees(LENS, state.lens, 0, 288, lenfix, 0, state.work, { bits: 9 });
      sym = 0;
      while (sym < 32) {
        state.lens[sym++] = 5;
      }
      inftrees(DISTS, state.lens, 0, 32, distfix, 0, state.work, { bits: 5 });
      virgin = false;
    }
    state.lencode = lenfix;
    state.lenbits = 9;
    state.distcode = distfix;
    state.distbits = 5;
  };
  var updatewindow = (strm, src, end, copy) => {
    let dist;
    const state = strm.state;
    if (state.window === null) {
      state.window = new Uint8Array(1 << state.wbits);
    }
    if (state.wsize === 0) {
      state.wsize = 1 << state.wbits;
      state.wnext = 0;
      state.whave = 0;
    }
    if (copy >= state.wsize) {
      state.window.set(src.subarray(end - state.wsize, end), 0);
      state.wnext = 0;
      state.whave = state.wsize;
    } else {
      dist = state.wsize - state.wnext;
      if (dist > copy) {
        dist = copy;
      }
      state.window.set(src.subarray(end - copy, end - copy + dist), state.wnext);
      copy -= dist;
      if (copy) {
        state.window.set(src.subarray(end - copy, end), 0);
        state.wnext = copy;
        state.whave = state.wsize;
      } else {
        state.wnext += dist;
        if (state.wnext === state.wsize) {
          state.wnext = 0;
        }
        if (state.whave < state.wsize) {
          state.whave += dist;
        }
      }
    }
    return 0;
  };
  var inflate$2 = (strm, flush) => {
    let state;
    let input, output;
    let next;
    let put;
    let have, left;
    let hold;
    let bits;
    let _in, _out;
    let copy;
    let from;
    let from_source;
    let here = 0;
    let here_bits, here_op, here_val;
    let last_bits, last_op, last_val;
    let len;
    let ret2;
    const hbuf = new Uint8Array(4);
    let opts;
    let n;
    const order = (
      /* permutation of code lengths */
      new Uint8Array([16, 17, 18, 0, 8, 7, 9, 6, 10, 5, 11, 4, 12, 3, 13, 2, 14, 1, 15])
    );
    if (inflateStateCheck(strm) || !strm.output || !strm.input && strm.avail_in !== 0) {
      return Z_STREAM_ERROR$1;
    }
    state = strm.state;
    if (state.mode === TYPE) {
      state.mode = TYPEDO;
    }
    put = strm.next_out;
    output = strm.output;
    left = strm.avail_out;
    next = strm.next_in;
    input = strm.input;
    have = strm.avail_in;
    hold = state.hold;
    bits = state.bits;
    _in = have;
    _out = left;
    ret2 = Z_OK$1;
    inf_leave:
      for (; ; ) {
        switch (state.mode) {
          case HEAD:
            if (state.wrap === 0) {
              state.mode = TYPEDO;
              break;
            }
            while (bits < 16) {
              if (have === 0) {
                break inf_leave;
              }
              have--;
              hold += input[next++] << bits;
              bits += 8;
            }
            if (state.wrap & 2 && hold === 35615) {
              if (state.wbits === 0) {
                state.wbits = 15;
              }
              state.check = 0;
              hbuf[0] = hold & 255;
              hbuf[1] = hold >>> 8 & 255;
              state.check = crc32_1(state.check, hbuf, 2, 0);
              hold = 0;
              bits = 0;
              state.mode = FLAGS;
              break;
            }
            if (state.head) {
              state.head.done = false;
            }
            if (!(state.wrap & 1) || /* check if zlib header allowed */
            (((hold & 255) << 8) + (hold >> 8)) % 31) {
              strm.msg = "incorrect header check";
              state.mode = BAD;
              break;
            }
            if ((hold & 15) !== Z_DEFLATED) {
              strm.msg = "unknown compression method";
              state.mode = BAD;
              break;
            }
            hold >>>= 4;
            bits -= 4;
            len = (hold & 15) + 8;
            if (state.wbits === 0) {
              state.wbits = len;
            }
            if (len > 15 || len > state.wbits) {
              strm.msg = "invalid window size";
              state.mode = BAD;
              break;
            }
            state.dmax = 1 << state.wbits;
            state.flags = 0;
            strm.adler = state.check = 1;
            state.mode = hold & 512 ? DICTID : TYPE;
            hold = 0;
            bits = 0;
            break;
          case FLAGS:
            while (bits < 16) {
              if (have === 0) {
                break inf_leave;
              }
              have--;
              hold += input[next++] << bits;
              bits += 8;
            }
            state.flags = hold;
            if ((state.flags & 255) !== Z_DEFLATED) {
              strm.msg = "unknown compression method";
              state.mode = BAD;
              break;
            }
            if (state.flags & 57344) {
              strm.msg = "unknown header flags set";
              state.mode = BAD;
              break;
            }
            if (state.head) {
              state.head.text = hold >> 8 & 1;
            }
            if (state.flags & 512 && state.wrap & 4) {
              hbuf[0] = hold & 255;
              hbuf[1] = hold >>> 8 & 255;
              state.check = crc32_1(state.check, hbuf, 2, 0);
            }
            hold = 0;
            bits = 0;
            state.mode = TIME;
          /* falls through */
          case TIME:
            while (bits < 32) {
              if (have === 0) {
                break inf_leave;
              }
              have--;
              hold += input[next++] << bits;
              bits += 8;
            }
            if (state.head) {
              state.head.time = hold;
            }
            if (state.flags & 512 && state.wrap & 4) {
              hbuf[0] = hold & 255;
              hbuf[1] = hold >>> 8 & 255;
              hbuf[2] = hold >>> 16 & 255;
              hbuf[3] = hold >>> 24 & 255;
              state.check = crc32_1(state.check, hbuf, 4, 0);
            }
            hold = 0;
            bits = 0;
            state.mode = OS;
          /* falls through */
          case OS:
            while (bits < 16) {
              if (have === 0) {
                break inf_leave;
              }
              have--;
              hold += input[next++] << bits;
              bits += 8;
            }
            if (state.head) {
              state.head.xflags = hold & 255;
              state.head.os = hold >> 8;
            }
            if (state.flags & 512 && state.wrap & 4) {
              hbuf[0] = hold & 255;
              hbuf[1] = hold >>> 8 & 255;
              state.check = crc32_1(state.check, hbuf, 2, 0);
            }
            hold = 0;
            bits = 0;
            state.mode = EXLEN;
          /* falls through */
          case EXLEN:
            if (state.flags & 1024) {
              while (bits < 16) {
                if (have === 0) {
                  break inf_leave;
                }
                have--;
                hold += input[next++] << bits;
                bits += 8;
              }
              state.length = hold;
              if (state.head) {
                state.head.extra_len = hold;
              }
              if (state.flags & 512 && state.wrap & 4) {
                hbuf[0] = hold & 255;
                hbuf[1] = hold >>> 8 & 255;
                state.check = crc32_1(state.check, hbuf, 2, 0);
              }
              hold = 0;
              bits = 0;
            } else if (state.head) {
              state.head.extra = null;
            }
            state.mode = EXTRA;
          /* falls through */
          case EXTRA:
            if (state.flags & 1024) {
              copy = state.length;
              if (copy > have) {
                copy = have;
              }
              if (copy) {
                if (state.head) {
                  len = state.head.extra_len - state.length;
                  if (!state.head.extra) {
                    state.head.extra = new Uint8Array(state.head.extra_len);
                  }
                  state.head.extra.set(
                    input.subarray(
                      next,
                      // extra field is limited to 65536 bytes
                      // - no need for additional size check
                      next + copy
                    ),
                    /*len + copy > state.head.extra_max - len ? state.head.extra_max : copy,*/
                    len
                  );
                }
                if (state.flags & 512 && state.wrap & 4) {
                  state.check = crc32_1(state.check, input, copy, next);
                }
                have -= copy;
                next += copy;
                state.length -= copy;
              }
              if (state.length) {
                break inf_leave;
              }
            }
            state.length = 0;
            state.mode = NAME;
          /* falls through */
          case NAME:
            if (state.flags & 2048) {
              if (have === 0) {
                break inf_leave;
              }
              copy = 0;
              do {
                len = input[next + copy++];
                if (state.head && len && state.length < 65536) {
                  state.head.name += String.fromCharCode(len);
                }
              } while (len && copy < have);
              if (state.flags & 512 && state.wrap & 4) {
                state.check = crc32_1(state.check, input, copy, next);
              }
              have -= copy;
              next += copy;
              if (len) {
                break inf_leave;
              }
            } else if (state.head) {
              state.head.name = null;
            }
            state.length = 0;
            state.mode = COMMENT;
          /* falls through */
          case COMMENT:
            if (state.flags & 4096) {
              if (have === 0) {
                break inf_leave;
              }
              copy = 0;
              do {
                len = input[next + copy++];
                if (state.head && len && state.length < 65536) {
                  state.head.comment += String.fromCharCode(len);
                }
              } while (len && copy < have);
              if (state.flags & 512 && state.wrap & 4) {
                state.check = crc32_1(state.check, input, copy, next);
              }
              have -= copy;
              next += copy;
              if (len) {
                break inf_leave;
              }
            } else if (state.head) {
              state.head.comment = null;
            }
            state.mode = HCRC;
          /* falls through */
          case HCRC:
            if (state.flags & 512) {
              while (bits < 16) {
                if (have === 0) {
                  break inf_leave;
                }
                have--;
                hold += input[next++] << bits;
                bits += 8;
              }
              if (state.wrap & 4 && hold !== (state.check & 65535)) {
                strm.msg = "header crc mismatch";
                state.mode = BAD;
                break;
              }
              hold = 0;
              bits = 0;
            }
            if (state.head) {
              state.head.hcrc = state.flags >> 9 & 1;
              state.head.done = true;
            }
            strm.adler = state.check = 0;
            state.mode = TYPE;
            break;
          case DICTID:
            while (bits < 32) {
              if (have === 0) {
                break inf_leave;
              }
              have--;
              hold += input[next++] << bits;
              bits += 8;
            }
            strm.adler = state.check = zswap32(hold);
            hold = 0;
            bits = 0;
            state.mode = DICT;
          /* falls through */
          case DICT:
            if (state.havedict === 0) {
              strm.next_out = put;
              strm.avail_out = left;
              strm.next_in = next;
              strm.avail_in = have;
              state.hold = hold;
              state.bits = bits;
              return Z_NEED_DICT$1;
            }
            strm.adler = state.check = 1;
            state.mode = TYPE;
          /* falls through */
          case TYPE:
            if (flush === Z_BLOCK || flush === Z_TREES) {
              break inf_leave;
            }
          /* falls through */
          case TYPEDO:
            if (state.last) {
              hold >>>= bits & 7;
              bits -= bits & 7;
              state.mode = CHECK;
              break;
            }
            while (bits < 3) {
              if (have === 0) {
                break inf_leave;
              }
              have--;
              hold += input[next++] << bits;
              bits += 8;
            }
            state.last = hold & 1;
            hold >>>= 1;
            bits -= 1;
            switch (hold & 3) {
              case 0:
                state.mode = STORED;
                break;
              case 1:
                fixedtables(state);
                state.mode = LEN_;
                if (flush === Z_TREES) {
                  hold >>>= 2;
                  bits -= 2;
                  break inf_leave;
                }
                break;
              case 2:
                state.mode = TABLE;
                break;
              case 3:
                strm.msg = "invalid block type";
                state.mode = BAD;
            }
            hold >>>= 2;
            bits -= 2;
            break;
          case STORED:
            hold >>>= bits & 7;
            bits -= bits & 7;
            while (bits < 32) {
              if (have === 0) {
                break inf_leave;
              }
              have--;
              hold += input[next++] << bits;
              bits += 8;
            }
            if ((hold & 65535) !== (hold >>> 16 ^ 65535)) {
              strm.msg = "invalid stored block lengths";
              state.mode = BAD;
              break;
            }
            state.length = hold & 65535;
            hold = 0;
            bits = 0;
            state.mode = COPY_;
            if (flush === Z_TREES) {
              break inf_leave;
            }
          /* falls through */
          case COPY_:
            state.mode = COPY;
          /* falls through */
          case COPY:
            copy = state.length;
            if (copy) {
              if (copy > have) {
                copy = have;
              }
              if (copy > left) {
                copy = left;
              }
              if (copy === 0) {
                break inf_leave;
              }
              output.set(input.subarray(next, next + copy), put);
              have -= copy;
              next += copy;
              left -= copy;
              put += copy;
              state.length -= copy;
              break;
            }
            state.mode = TYPE;
            break;
          case TABLE:
            while (bits < 14) {
              if (have === 0) {
                break inf_leave;
              }
              have--;
              hold += input[next++] << bits;
              bits += 8;
            }
            state.nlen = (hold & 31) + 257;
            hold >>>= 5;
            bits -= 5;
            state.ndist = (hold & 31) + 1;
            hold >>>= 5;
            bits -= 5;
            state.ncode = (hold & 15) + 4;
            hold >>>= 4;
            bits -= 4;
            if (state.nlen > 286 || state.ndist > 30) {
              strm.msg = "too many length or distance symbols";
              state.mode = BAD;
              break;
            }
            state.have = 0;
            state.mode = LENLENS;
          /* falls through */
          case LENLENS:
            while (state.have < state.ncode) {
              while (bits < 3) {
                if (have === 0) {
                  break inf_leave;
                }
                have--;
                hold += input[next++] << bits;
                bits += 8;
              }
              state.lens[order[state.have++]] = hold & 7;
              hold >>>= 3;
              bits -= 3;
            }
            while (state.have < 19) {
              state.lens[order[state.have++]] = 0;
            }
            state.lencode = state.lendyn;
            state.lenbits = 7;
            opts = { bits: state.lenbits };
            ret2 = inftrees(CODES, state.lens, 0, 19, state.lencode, 0, state.work, opts);
            state.lenbits = opts.bits;
            if (ret2) {
              strm.msg = "invalid code lengths set";
              state.mode = BAD;
              break;
            }
            state.have = 0;
            state.mode = CODELENS;
          /* falls through */
          case CODELENS:
            while (state.have < state.nlen + state.ndist) {
              for (; ; ) {
                here = state.lencode[hold & (1 << state.lenbits) - 1];
                here_bits = here >>> 24;
                here_op = here >>> 16 & 255;
                here_val = here & 65535;
                if (here_bits <= bits) {
                  break;
                }
                if (have === 0) {
                  break inf_leave;
                }
                have--;
                hold += input[next++] << bits;
                bits += 8;
              }
              if (here_val < 16) {
                hold >>>= here_bits;
                bits -= here_bits;
                state.lens[state.have++] = here_val;
              } else {
                if (here_val === 16) {
                  n = here_bits + 2;
                  while (bits < n) {
                    if (have === 0) {
                      break inf_leave;
                    }
                    have--;
                    hold += input[next++] << bits;
                    bits += 8;
                  }
                  hold >>>= here_bits;
                  bits -= here_bits;
                  if (state.have === 0) {
                    strm.msg = "invalid bit length repeat";
                    state.mode = BAD;
                    break;
                  }
                  len = state.lens[state.have - 1];
                  copy = 3 + (hold & 3);
                  hold >>>= 2;
                  bits -= 2;
                } else if (here_val === 17) {
                  n = here_bits + 3;
                  while (bits < n) {
                    if (have === 0) {
                      break inf_leave;
                    }
                    have--;
                    hold += input[next++] << bits;
                    bits += 8;
                  }
                  hold >>>= here_bits;
                  bits -= here_bits;
                  len = 0;
                  copy = 3 + (hold & 7);
                  hold >>>= 3;
                  bits -= 3;
                } else {
                  n = here_bits + 7;
                  while (bits < n) {
                    if (have === 0) {
                      break inf_leave;
                    }
                    have--;
                    hold += input[next++] << bits;
                    bits += 8;
                  }
                  hold >>>= here_bits;
                  bits -= here_bits;
                  len = 0;
                  copy = 11 + (hold & 127);
                  hold >>>= 7;
                  bits -= 7;
                }
                if (state.have + copy > state.nlen + state.ndist) {
                  strm.msg = "invalid bit length repeat";
                  state.mode = BAD;
                  break;
                }
                while (copy--) {
                  state.lens[state.have++] = len;
                }
              }
            }
            if (state.mode === BAD) {
              break;
            }
            if (state.lens[256] === 0) {
              strm.msg = "invalid code -- missing end-of-block";
              state.mode = BAD;
              break;
            }
            state.lenbits = 9;
            opts = { bits: state.lenbits };
            ret2 = inftrees(LENS, state.lens, 0, state.nlen, state.lencode, 0, state.work, opts);
            state.lenbits = opts.bits;
            if (ret2) {
              strm.msg = "invalid literal/lengths set";
              state.mode = BAD;
              break;
            }
            state.distbits = 6;
            state.distcode = state.distdyn;
            opts = { bits: state.distbits };
            ret2 = inftrees(DISTS, state.lens, state.nlen, state.ndist, state.distcode, 0, state.work, opts);
            state.distbits = opts.bits;
            if (ret2) {
              strm.msg = "invalid distances set";
              state.mode = BAD;
              break;
            }
            state.mode = LEN_;
            if (flush === Z_TREES) {
              break inf_leave;
            }
          /* falls through */
          case LEN_:
            state.mode = LEN;
          /* falls through */
          case LEN:
            if (have >= 6 && left >= 258) {
              strm.next_out = put;
              strm.avail_out = left;
              strm.next_in = next;
              strm.avail_in = have;
              state.hold = hold;
              state.bits = bits;
              inffast(strm, _out);
              put = strm.next_out;
              output = strm.output;
              left = strm.avail_out;
              next = strm.next_in;
              input = strm.input;
              have = strm.avail_in;
              hold = state.hold;
              bits = state.bits;
              if (state.mode === TYPE) {
                state.back = -1;
              }
              break;
            }
            state.back = 0;
            for (; ; ) {
              here = state.lencode[hold & (1 << state.lenbits) - 1];
              here_bits = here >>> 24;
              here_op = here >>> 16 & 255;
              here_val = here & 65535;
              if (here_bits <= bits) {
                break;
              }
              if (have === 0) {
                break inf_leave;
              }
              have--;
              hold += input[next++] << bits;
              bits += 8;
            }
            if (here_op && (here_op & 240) === 0) {
              last_bits = here_bits;
              last_op = here_op;
              last_val = here_val;
              for (; ; ) {
                here = state.lencode[last_val + ((hold & (1 << last_bits + last_op) - 1) >> last_bits)];
                here_bits = here >>> 24;
                here_op = here >>> 16 & 255;
                here_val = here & 65535;
                if (last_bits + here_bits <= bits) {
                  break;
                }
                if (have === 0) {
                  break inf_leave;
                }
                have--;
                hold += input[next++] << bits;
                bits += 8;
              }
              hold >>>= last_bits;
              bits -= last_bits;
              state.back += last_bits;
            }
            hold >>>= here_bits;
            bits -= here_bits;
            state.back += here_bits;
            state.length = here_val;
            if (here_op === 0) {
              state.mode = LIT;
              break;
            }
            if (here_op & 32) {
              state.back = -1;
              state.mode = TYPE;
              break;
            }
            if (here_op & 64) {
              strm.msg = "invalid literal/length code";
              state.mode = BAD;
              break;
            }
            state.extra = here_op & 15;
            state.mode = LENEXT;
          /* falls through */
          case LENEXT:
            if (state.extra) {
              n = state.extra;
              while (bits < n) {
                if (have === 0) {
                  break inf_leave;
                }
                have--;
                hold += input[next++] << bits;
                bits += 8;
              }
              state.length += hold & (1 << state.extra) - 1;
              hold >>>= state.extra;
              bits -= state.extra;
              state.back += state.extra;
            }
            state.was = state.length;
            state.mode = DIST;
          /* falls through */
          case DIST:
            for (; ; ) {
              here = state.distcode[hold & (1 << state.distbits) - 1];
              here_bits = here >>> 24;
              here_op = here >>> 16 & 255;
              here_val = here & 65535;
              if (here_bits <= bits) {
                break;
              }
              if (have === 0) {
                break inf_leave;
              }
              have--;
              hold += input[next++] << bits;
              bits += 8;
            }
            if ((here_op & 240) === 0) {
              last_bits = here_bits;
              last_op = here_op;
              last_val = here_val;
              for (; ; ) {
                here = state.distcode[last_val + ((hold & (1 << last_bits + last_op) - 1) >> last_bits)];
                here_bits = here >>> 24;
                here_op = here >>> 16 & 255;
                here_val = here & 65535;
                if (last_bits + here_bits <= bits) {
                  break;
                }
                if (have === 0) {
                  break inf_leave;
                }
                have--;
                hold += input[next++] << bits;
                bits += 8;
              }
              hold >>>= last_bits;
              bits -= last_bits;
              state.back += last_bits;
            }
            hold >>>= here_bits;
            bits -= here_bits;
            state.back += here_bits;
            if (here_op & 64) {
              strm.msg = "invalid distance code";
              state.mode = BAD;
              break;
            }
            state.offset = here_val;
            state.extra = here_op & 15;
            state.mode = DISTEXT;
          /* falls through */
          case DISTEXT:
            if (state.extra) {
              n = state.extra;
              while (bits < n) {
                if (have === 0) {
                  break inf_leave;
                }
                have--;
                hold += input[next++] << bits;
                bits += 8;
              }
              state.offset += hold & (1 << state.extra) - 1;
              hold >>>= state.extra;
              bits -= state.extra;
              state.back += state.extra;
            }
            if (state.offset > state.dmax) {
              strm.msg = "invalid distance too far back";
              state.mode = BAD;
              break;
            }
            state.mode = MATCH;
          /* falls through */
          case MATCH:
            if (left === 0) {
              break inf_leave;
            }
            copy = _out - left;
            if (state.offset > copy) {
              copy = state.offset - copy;
              if (copy > state.whave) {
                if (state.sane) {
                  strm.msg = "invalid distance too far back";
                  state.mode = BAD;
                  break;
                }
              }
              if (copy > state.wnext) {
                copy -= state.wnext;
                from = state.wsize - copy;
              } else {
                from = state.wnext - copy;
              }
              if (copy > state.length) {
                copy = state.length;
              }
              from_source = state.window;
            } else {
              from_source = output;
              from = put - state.offset;
              copy = state.length;
            }
            if (copy > left) {
              copy = left;
            }
            left -= copy;
            state.length -= copy;
            do {
              output[put++] = from_source[from++];
            } while (--copy);
            if (state.length === 0) {
              state.mode = LEN;
            }
            break;
          case LIT:
            if (left === 0) {
              break inf_leave;
            }
            output[put++] = state.length;
            left--;
            state.mode = LEN;
            break;
          case CHECK:
            if (state.wrap) {
              while (bits < 32) {
                if (have === 0) {
                  break inf_leave;
                }
                have--;
                hold |= input[next++] << bits;
                bits += 8;
              }
              _out -= left;
              strm.total_out += _out;
              state.total += _out;
              if (state.wrap & 4 && _out) {
                strm.adler = state.check = /*UPDATE_CHECK(state.check, put - _out, _out);*/
                state.flags ? crc32_1(state.check, output, _out, put - _out) : adler32_1(state.check, output, _out, put - _out);
              }
              _out = left;
              if (state.wrap & 4 && (state.flags ? hold : zswap32(hold)) !== state.check) {
                strm.msg = "incorrect data check";
                state.mode = BAD;
                break;
              }
              hold = 0;
              bits = 0;
            }
            state.mode = LENGTH;
          /* falls through */
          case LENGTH:
            if (state.wrap && state.flags) {
              while (bits < 32) {
                if (have === 0) {
                  break inf_leave;
                }
                have--;
                hold += input[next++] << bits;
                bits += 8;
              }
              if (state.wrap & 4 && hold !== (state.total & 4294967295)) {
                strm.msg = "incorrect length check";
                state.mode = BAD;
                break;
              }
              hold = 0;
              bits = 0;
            }
            state.mode = DONE;
          /* falls through */
          case DONE:
            ret2 = Z_STREAM_END$1;
            break inf_leave;
          case BAD:
            ret2 = Z_DATA_ERROR$1;
            break inf_leave;
          case MEM:
            return Z_MEM_ERROR$1;
          case SYNC:
          /* falls through */
          default:
            return Z_STREAM_ERROR$1;
        }
      }
    strm.next_out = put;
    strm.avail_out = left;
    strm.next_in = next;
    strm.avail_in = have;
    state.hold = hold;
    state.bits = bits;
    if (state.wsize || _out !== strm.avail_out && state.mode < BAD && (state.mode < CHECK || flush !== Z_FINISH$1)) {
      if (updatewindow(strm, strm.output, strm.next_out, _out - strm.avail_out)) ;
    }
    _in -= strm.avail_in;
    _out -= strm.avail_out;
    strm.total_in += _in;
    strm.total_out += _out;
    state.total += _out;
    if (state.wrap & 4 && _out) {
      strm.adler = state.check = /*UPDATE_CHECK(state.check, strm.next_out - _out, _out);*/
      state.flags ? crc32_1(state.check, output, _out, strm.next_out - _out) : adler32_1(state.check, output, _out, strm.next_out - _out);
    }
    strm.data_type = state.bits + (state.last ? 64 : 0) + (state.mode === TYPE ? 128 : 0) + (state.mode === LEN_ || state.mode === COPY_ ? 256 : 0);
    if ((_in === 0 && _out === 0 || flush === Z_FINISH$1) && ret2 === Z_OK$1) {
      ret2 = Z_BUF_ERROR$1;
    }
    return ret2;
  };
  var inflateEnd = (strm) => {
    if (inflateStateCheck(strm)) {
      return Z_STREAM_ERROR$1;
    }
    let state = strm.state;
    if (state.window) {
      state.window = null;
    }
    strm.state = null;
    return Z_OK$1;
  };
  var inflateGetHeader = (strm, head) => {
    if (inflateStateCheck(strm)) {
      return Z_STREAM_ERROR$1;
    }
    const state = strm.state;
    if ((state.wrap & 2) === 0) {
      return Z_STREAM_ERROR$1;
    }
    state.head = head;
    head.done = false;
    return Z_OK$1;
  };
  var inflateSetDictionary = (strm, dictionary) => {
    const dictLength = dictionary.length;
    let state;
    let dictid;
    let ret2;
    if (inflateStateCheck(strm)) {
      return Z_STREAM_ERROR$1;
    }
    state = strm.state;
    if (state.wrap !== 0 && state.mode !== DICT) {
      return Z_STREAM_ERROR$1;
    }
    if (state.mode === DICT) {
      dictid = 1;
      dictid = adler32_1(dictid, dictionary, dictLength, 0);
      if (dictid !== state.check) {
        return Z_DATA_ERROR$1;
      }
    }
    ret2 = updatewindow(strm, dictionary, dictLength, dictLength);
    if (ret2) {
      state.mode = MEM;
      return Z_MEM_ERROR$1;
    }
    state.havedict = 1;
    return Z_OK$1;
  };
  var inflateReset_1 = inflateReset;
  var inflateReset2_1 = inflateReset2;
  var inflateResetKeep_1 = inflateResetKeep;
  var inflateInit_1 = inflateInit;
  var inflateInit2_1 = inflateInit2;
  var inflate_2$1 = inflate$2;
  var inflateEnd_1 = inflateEnd;
  var inflateGetHeader_1 = inflateGetHeader;
  var inflateSetDictionary_1 = inflateSetDictionary;
  var inflateInfo = "pako inflate (from Nodeca project)";
  var inflate_1$2 = {
    inflateReset: inflateReset_1,
    inflateReset2: inflateReset2_1,
    inflateResetKeep: inflateResetKeep_1,
    inflateInit: inflateInit_1,
    inflateInit2: inflateInit2_1,
    inflate: inflate_2$1,
    inflateEnd: inflateEnd_1,
    inflateGetHeader: inflateGetHeader_1,
    inflateSetDictionary: inflateSetDictionary_1,
    inflateInfo
  };
  function GZheader() {
    this.text = 0;
    this.time = 0;
    this.xflags = 0;
    this.os = 0;
    this.extra = null;
    this.extra_len = 0;
    this.name = "";
    this.comment = "";
    this.hcrc = 0;
    this.done = false;
  }
  var gzheader = GZheader;
  var toString = Object.prototype.toString;
  var {
    Z_NO_FLUSH,
    Z_FINISH,
    Z_OK,
    Z_STREAM_END,
    Z_NEED_DICT,
    Z_STREAM_ERROR,
    Z_DATA_ERROR,
    Z_MEM_ERROR,
    Z_BUF_ERROR
  } = constants$2;
  var defaultOptions = {
    chunkSize: 1024 * 64,
    windowBits: 15,
    to: ""
  };
  function Inflate$1(options) {
    this.options = common.assign({}, defaultOptions, options || {});
    const opt = this.options;
    if (opt.raw && opt.windowBits >= 0 && opt.windowBits < 16) {
      opt.windowBits = -opt.windowBits;
      if (opt.windowBits === 0) {
        opt.windowBits = -15;
      }
    }
    if (opt.windowBits >= 0 && opt.windowBits < 16 && !(options && options.windowBits)) {
      opt.windowBits += 32;
    }
    if (opt.windowBits > 15 && opt.windowBits < 48) {
      if ((opt.windowBits & 15) === 0) {
        opt.windowBits |= 15;
      }
    }
    this.err = 0;
    this.msg = "";
    this.ended = false;
    this.chunks = [];
    this.strm = new zstream();
    this.strm.avail_out = 0;
    let status = inflate_1$2.inflateInit2(
      this.strm,
      opt.windowBits
    );
    if (status !== Z_OK) {
      throw new Error(messages[status]);
    }
    this.header = new gzheader();
    inflate_1$2.inflateGetHeader(this.strm, this.header);
    if (opt.dictionary) {
      if (typeof opt.dictionary === "string") {
        opt.dictionary = strings.string2buf(opt.dictionary);
      } else if (toString.call(opt.dictionary) === "[object ArrayBuffer]") {
        opt.dictionary = new Uint8Array(opt.dictionary);
      }
      if (opt.raw) {
        status = inflate_1$2.inflateSetDictionary(this.strm, opt.dictionary);
        if (status !== Z_OK) {
          throw new Error(messages[status]);
        }
      }
    }
  }
  Inflate$1.prototype.push = function(data, flush_mode) {
    const strm = this.strm;
    const chunkSize = this.options.chunkSize;
    const dictionary = this.options.dictionary;
    let status, _flush_mode, last_avail_out;
    if (this.ended) return false;
    if (flush_mode === ~~flush_mode) _flush_mode = flush_mode;
    else _flush_mode = flush_mode === true ? Z_FINISH : Z_NO_FLUSH;
    if (toString.call(data) === "[object ArrayBuffer]") {
      strm.input = new Uint8Array(data);
    } else {
      strm.input = data;
    }
    strm.next_in = 0;
    strm.avail_in = strm.input.length;
    for (; ; ) {
      if (strm.avail_out === 0) {
        strm.output = new Uint8Array(chunkSize);
        strm.next_out = 0;
        strm.avail_out = chunkSize;
      }
      status = inflate_1$2.inflate(strm, _flush_mode);
      if (status === Z_NEED_DICT && dictionary) {
        status = inflate_1$2.inflateSetDictionary(strm, dictionary);
        if (status === Z_OK) {
          status = inflate_1$2.inflate(strm, _flush_mode);
        } else if (status === Z_DATA_ERROR) {
          status = Z_NEED_DICT;
        }
      }
      while (strm.avail_in > 0 && status === Z_STREAM_END && strm.state.wrap & 2 && strm.state.flags !== 0 && strm.input[strm.next_in] !== 0) {
        inflate_1$2.inflateReset(strm);
        status = inflate_1$2.inflate(strm, _flush_mode);
      }
      switch (status) {
        case Z_STREAM_ERROR:
        case Z_DATA_ERROR:
        case Z_NEED_DICT:
        case Z_MEM_ERROR:
          this.onEnd(status);
          this.ended = true;
          return false;
      }
      last_avail_out = strm.avail_out;
      if (strm.next_out) {
        if (strm.avail_out === 0 || status === Z_STREAM_END || _flush_mode > 0) {
          if (this.options.to === "string") {
            let next_out_utf8 = strings.utf8border(strm.output, strm.next_out);
            let tail = strm.next_out - next_out_utf8;
            let utf8str = strings.buf2string(strm.output, next_out_utf8);
            strm.next_out = tail;
            strm.avail_out = chunkSize - tail;
            if (tail) strm.output.set(strm.output.subarray(next_out_utf8, next_out_utf8 + tail), 0);
            this.onData(utf8str);
          } else {
            this.onData(strm.output.length === strm.next_out ? strm.output : strm.output.subarray(0, strm.next_out));
            strm.avail_out = 0;
            strm.next_out = 0;
          }
        }
      }
      if ((status === Z_OK || status === Z_BUF_ERROR) && last_avail_out === 0) continue;
      if (status === Z_STREAM_END) {
        status = inflate_1$2.inflateEnd(this.strm);
        this.onEnd(status);
        this.ended = true;
        return true;
      }
      if (strm.avail_in === 0) {
        if (_flush_mode === Z_FINISH) {
          status = inflate_1$2.inflateEnd(this.strm);
          this.onEnd(status === Z_OK ? Z_BUF_ERROR : status);
          this.ended = true;
          return false;
        }
        break;
      }
    }
    return true;
  };
  Inflate$1.prototype.onData = function(chunk) {
    this.chunks.push(chunk);
  };
  Inflate$1.prototype.onEnd = function(status) {
    if (status === Z_OK) {
      if (this.options.to === "string") {
        this.result = this.chunks.join("");
      } else {
        this.result = common.flattenChunks(this.chunks);
      }
    }
    this.chunks = [];
    this.err = status;
    this.msg = this.strm.msg;
  };
  function inflate$1(input, options) {
    const inflator = new Inflate$1(options);
    inflator.push(input, true);
    if (inflator.err) throw inflator.msg || messages[inflator.err];
    return inflator.result;
  }
  function inflateRaw$1(input, options) {
    options = options || {};
    options.raw = true;
    return inflate$1(input, options);
  }
  var Inflate_1$1 = Inflate$1;
  var inflate_2 = inflate$1;
  var inflateRaw_1$1 = inflateRaw$1;
  var ungzip$1 = inflate$1;
  var constants = constants$2;
  var inflate_1$1 = {
    Inflate: Inflate_1$1,
    inflate: inflate_2,
    inflateRaw: inflateRaw_1$1,
    ungzip: ungzip$1,
    constants
  };
  var { Deflate, deflate, deflateRaw, gzip } = deflate_1$1;
  var { Inflate, inflate, inflateRaw, ungzip } = inflate_1$1;
  var Deflate_1 = Deflate;
  var deflate_1 = deflate;
  var deflateRaw_1 = deflateRaw;
  var gzip_1 = gzip;
  var Inflate_1 = Inflate;
  var inflate_1 = inflate;
  var inflateRaw_1 = inflateRaw;
  var ungzip_1 = ungzip;
  var constants_1 = constants$2;
  var pako = {
    Deflate: Deflate_1,
    deflate: deflate_1,
    deflateRaw: deflateRaw_1,
    gzip: gzip_1,
    Inflate: Inflate_1,
    inflate: inflate_1,
    inflateRaw: inflateRaw_1,
    ungzip: ungzip_1,
    constants: constants_1
  };

  // ../../../../../../Temp/phonics-mdict-inspect/goworks/bundle/node_modules/@goworks/mdict/src/minilzo-decompress.js
  function FlexBuffer() {
    return {
      require: function(n) {
        var r = this.c - this.l + n;
        if (r > 0) {
          var tmp = new Uint8Array(this.l += this.blockSize * Math.ceil(r / this.blockSize));
          tmp.set(this.buf);
          this.buf = tmp;
        }
        this.c += n;
        return this.buf;
      },
      alloc: function(initSize, blockSize) {
        this.blockSize = this.roundUp(blockSize || 4096);
        this.c = 0;
        this.l = this.roundUp(initSize) | 0;
        this.l += this.blockSize - this.l % this.blockSize;
        this.buf = new Uint8Array(this.l);
        return this.buf;
      },
      roundUp: function(n) {
        var r = n % 4;
        return r === 0 ? n : n + 4 - r;
      },
      reset: function() {
        this.c = 0;
        this.l = this.buf.length;
      },
      pack: function(size) {
        return this.buf.subarray(0, size);
      }
    };
  }
  var lzo1x = /* @__PURE__ */ (function() {
    function decompress(inBuf, outBuf) {
      var c_top_loop = 1;
      var c_first_literal_run = 2;
      var c_match = 3;
      var c_copy_match = 4;
      var c_match_done = 5;
      var c_match_next = 6;
      var out = outBuf.buf, op = 0, ip = 0, t = inBuf[ip], state = c_top_loop, m_pos = 0, ip_end = inBuf.length;
      if (t > 17) {
        ip++;
        t -= 17;
        if (t < 4) {
          state = c_match_next;
        } else {
          out = outBuf.require(t);
          do {
            out[op++] = inBuf[ip++];
          } while (--t > 0);
          state = c_first_literal_run;
        }
      }
      top_loop_ori: do {
        var if_block = false;
        switch (state) {
          // while (true)  top_loop_ori
          case c_top_loop:
            t = inBuf[ip++];
            if (t >= 16) {
              state = c_match;
              continue top_loop_ori;
            }
            if (t === 0) {
              while (inBuf[ip] === 0) {
                t += 255;
                ip++;
              }
              t += 15 + inBuf[ip++];
            }
            t += 3;
            out = outBuf.require(t);
            do
              out[op++] = inBuf[ip++];
            while (--t > 0);
          case c_first_literal_run:
            t = inBuf[ip++];
            if (t >= 16) {
              state = c_match;
              continue top_loop_ori;
            }
            m_pos = op - 2049 - (t >> 2) - (inBuf[ip++] << 2);
            out = outBuf.require(3);
            out[op++] = out[m_pos++];
            out[op++] = out[m_pos++];
            out[op++] = out[m_pos];
            state = c_match_done;
            continue top_loop_ori;
          //goto match_done;
          case c_match:
            if (t >= 64) {
              m_pos = op - 1 - (t >> 2 & 7) - (inBuf[ip++] << 3);
              t = (t >> 5) - 1;
              state = c_copy_match;
              continue top_loop_ori;
            } else if (t >= 32) {
              t &= 31;
              if (t === 0) {
                while (inBuf[ip] === 0) {
                  t += 255;
                  ip++;
                }
                t += 31 + inBuf[ip++];
              }
              m_pos = op - 1 - (inBuf[ip] + (inBuf[ip + 1] << 8) >> 2);
              ip += 2;
            } else if (t >= 16) {
              m_pos = op - ((t & 8) << 11);
              t &= 7;
              if (t === 0) {
                while (inBuf[ip] === 0) {
                  t += 255;
                  ip++;
                }
                t += 7 + inBuf[ip++];
              }
              m_pos -= inBuf[ip] + (inBuf[ip + 1] << 8) >> 2;
              ip += 2;
              if (m_pos === op) {
                break top_loop_ori;
              }
              m_pos -= 16384;
            } else {
              m_pos = op - 1 - (t >> 2) - (inBuf[ip++] << 2);
              out = outBuf.require(2);
              out[op++] = out[m_pos++];
              out[op++] = out[m_pos];
              state = c_match_done;
              continue top_loop_ori;
            }
            if (t >= 6 && op - m_pos >= 4) {
              if_block = true;
              t += 2;
              out = outBuf.require(t);
              do
                out[op++] = out[m_pos++];
              while (--t > 0);
            }
          case c_copy_match:
            if (!if_block) {
              t += 2;
              out = outBuf.require(t);
              do
                out[op++] = out[m_pos++];
              while (--t > 0);
            }
          case c_match_done:
            t = inBuf[ip - 2] & 3;
            if (t === 0) {
              state = c_top_loop;
              continue top_loop_ori;
            }
          case c_match_next:
            out = outBuf.require(1);
            out[op++] = inBuf[ip++];
            if (t > 1) {
              out = outBuf.require(1);
              out[op++] = inBuf[ip++];
              if (t > 2) {
                out = outBuf.require(1);
                out[op++] = inBuf[ip++];
              }
            }
            t = inBuf[ip++];
            state = c_match;
            continue top_loop_ori;
        }
      } while (true);
      return outBuf.pack(op);
    }
    return {
      /**
       * Decompress LZO compressed data.
       * Usage:
       *   result = lzo.decompress(input);
       *   result = lzo.decompress(input, {initSize: 16000, blockSize: 8192});
       *   result = lzo.decompress(input, initSize, blockSize);
       * or 
       *   var output = lzo.createFlexBuffer(initSize, blockSize);
       *   result = lzo.decompress(input, output);  // which output FlexBuffer can be resued to improve performance
       * @param input ArrayBuffer or Uint8Array object containing LZO compressed data.
       * @param second argument
       *          options {initSize: .., blockSize: ..} object, used to create output FlexBuffer
       *          initSize number of initial size for output buffer (at least length of input buffer whether missing or a lesser value)
       *          output a re-usable FlexBuffer object which can be used to improve performance
       * @param blockSize optional third argument block size used to extend output ArrayBuffer, default is 8192
       * @return Uint8Array containing decompressed data. For performance reason, its underground ArrayBuffer 
       *         is not truncated to the same size of output data, which can be accessed through TypedArray.prototype.buffer.
       */
      decompress: function(input, options, blockSize) {
        var output;
        if (options.require instanceof Function) {
          output = options;
          output.reset();
        } else {
          if (typeof options === "number") {
            options = { initSize: options, blockSize: blockSize || 8192 };
          }
          output = this.createFlexBuffer(options.initSize || input.length, options.blockSize || 8192);
        }
        return decompress(input, output);
      },
      createFlexBuffer: function(initSize, blockSize) {
        var output = FlexBuffer();
        output.alloc(initSize, blockSize);
        return output;
      }
    };
  })();
  var minilzo_decompress_default = lzo1x;

  // ../../../../../../Temp/phonics-mdict-inspect/goworks/bundle/node_modules/@goworks/mdict/src/ripemd128.js
  function asUint32Array(arr) {
    return new Uint32Array(arr);
  }
  function concat(a, b) {
    var c = new a.constructor(a.length + b.length);
    c.set(a);
    c.set(b, a.length);
    return c;
  }
  function rotl(x, n) {
    return x >>> 32 - n | x << n;
  }
  var S = [
    [11, 14, 15, 12, 5, 8, 7, 9, 11, 13, 14, 15, 6, 7, 9, 8],
    // round 1
    [7, 6, 8, 13, 11, 9, 7, 15, 7, 12, 15, 9, 11, 7, 13, 12],
    // round 2
    [11, 13, 6, 7, 14, 9, 13, 15, 14, 8, 13, 6, 5, 12, 7, 5],
    // round 3
    [11, 12, 14, 15, 14, 15, 9, 8, 9, 14, 5, 6, 8, 6, 5, 12],
    // round 4
    [8, 9, 9, 11, 13, 15, 15, 5, 7, 7, 8, 11, 14, 14, 12, 6],
    // parallel round 1
    [9, 13, 15, 7, 12, 8, 9, 11, 7, 7, 12, 7, 6, 15, 13, 11],
    // parallel round 2
    [9, 7, 15, 11, 8, 6, 6, 14, 12, 13, 5, 14, 13, 13, 7, 5],
    // parallel round 3
    [15, 5, 8, 11, 14, 14, 6, 14, 6, 9, 12, 9, 12, 5, 15, 8]
    // parallel round 4
  ].map(asUint32Array);
  var X = [
    [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15],
    // round 1
    [7, 4, 13, 1, 10, 6, 15, 3, 12, 0, 9, 5, 2, 14, 11, 8],
    // round 2
    [3, 10, 14, 4, 9, 15, 8, 1, 2, 7, 0, 6, 13, 11, 5, 12],
    // round 3
    [1, 9, 11, 10, 0, 8, 12, 4, 13, 3, 7, 15, 14, 5, 6, 2],
    // round 4
    [5, 14, 7, 0, 9, 2, 11, 4, 13, 6, 15, 8, 1, 10, 3, 12],
    // parallel round 1
    [6, 11, 3, 7, 0, 13, 5, 10, 14, 15, 8, 12, 4, 9, 1, 2],
    // parallel round 2
    [15, 5, 1, 3, 7, 14, 6, 9, 11, 8, 12, 2, 10, 0, 4, 13],
    // parallel round 3
    [8, 6, 4, 1, 3, 11, 15, 0, 5, 12, 2, 13, 9, 7, 10, 14]
    // parallel round 4
  ].map(asUint32Array);
  var K = asUint32Array([
    0,
    // FF
    1518500249,
    // GG
    1859775393,
    // HH
    2400959708,
    // II
    1352829926,
    // III
    1548603684,
    // HHH
    1836072691,
    // GGG
    0
    // FFF
  ]);
  var F = [
    function(x, y, z) {
      return x ^ y ^ z;
    },
    function(x, y, z) {
      return x & y | ~x & z;
    },
    function(x, y, z) {
      return (x | ~y) ^ z;
    },
    function(x, y, z) {
      return x & z | y & ~z;
    }
  ];
  function ripemd128(data) {
    var aa, bb, cc, dd, aaa, bbb, ccc, ddd, i, l, r, rr, t, tmp, x, hash = new Uint32Array([1732584193, 4023233417, 2562383102, 271733878]), bytes = data.length;
    var padding = new Uint8Array((bytes % 64 < 56 ? 56 : 120) - bytes % 64);
    padding[0] = [128];
    data = new Uint32Array(concat(data, padding).buffer);
    bytes = bytes << 3;
    x = concat(data, [bytes, bytes >> 31 >> 1]);
    for (i = 0, t = 0, l = x.length; i < l; i += 16, t = 0) {
      aa = aaa = hash[0];
      bb = bbb = hash[1];
      cc = ccc = hash[2];
      dd = ddd = hash[3];
      for (; t < 64; ++t) {
        r = ~~(t / 16);
        aa = rotl(aa + F[r](bb, cc, dd) + x[i + X[r][t % 16]] + K[r], S[r][t % 16]);
        tmp = dd;
        dd = cc;
        cc = bb;
        bb = aa;
        aa = tmp;
      }
      for (; t < 128; ++t) {
        r = ~~(t / 16);
        rr = ~~((63 - t % 64) / 16);
        aaa = rotl(aaa + F[rr](bbb, ccc, ddd) + x[i + X[r][t % 16]] + K[r], S[r][t % 16]);
        tmp = ddd;
        ddd = ccc;
        ccc = bbb;
        bbb = aaa;
        aaa = tmp;
      }
      ddd = hash[1] + cc + ddd;
      hash[1] = hash[2] + dd + aaa;
      hash[2] = hash[3] + aa + bbb;
      hash[3] = hash[0] + bb + ccc;
      hash[0] = ddd;
    }
    return new Uint8Array(hash.buffer);
  }
  var ripemd128_default = ripemd128;

  // ../../../../../../Temp/phonics-mdict-inspect/goworks/bundle/node_modules/@goworks/mdict/src/parseXml.js
  function parseXml(str) {
    return new DOMParser().parseFromString(str, "text/xml");
  }

  // ../../../../../../Temp/phonics-mdict-inspect/goworks/bundle/node_modules/@goworks/mdict/src/mdict-common.js
  var getExtension = function(filename, defaultExt) {
    return /(?:\.([^.]+))?$/.exec(filename)[1] || defaultExt;
  };
  var REGEXP_STRIPKEY = {
    "mdx": /[()., '/\\@_-]()/g,
    "mdd": /([.][^.]*$)|[()., '/\\@_-]/g
    // strip '.' before file extension that is keeping the last period
  };
  var log = function() {
    console.log.apply(console, [].slice.apply(arguments));
  };

  // ../../../../../../Temp/phonics-mdict-inspect/goworks/bundle/node_modules/@goworks/mdict/src/mdict-parser.js
  var import_bluebird = __toESM(require_bluebird());
  var UNDEFINED = void 0;
  var UTF_16LE = new TextDecoder("utf-16le");
  function conseq() {
    return arguments[0];
  }
  function decrypt(buf, key) {
    key = ripemd128_default(key);
    var byte, keylen = key.length, prev = 54, i = 0, len = buf.length;
    for (; i < len; i++) {
      byte = buf[i];
      byte = byte >> 4 | byte << 4;
      byte = byte ^ prev ^ i & 255 ^ key[i % keylen];
      prev = buf[i];
      buf[i] = byte;
    }
    return buf;
  }
  function spreadus() {
    var args = Array.prototype.slice.apply(arguments);
    args._spreadus_ = true;
    return args;
  }
  function sliceThen(file, offset, len) {
    var p = new import_bluebird.default(function(_resolve) {
      var reader = new FileReader();
      reader.onload = function() {
        _resolve(reader.result);
      };
      reader.readAsArrayBuffer(file.slice(offset, offset + len));
    });
    p.exec = function(proc) {
      var args = Array.prototype.slice.call(arguments, 1);
      return p.then(function(data) {
        args.unshift(data);
        var ret2 = proc.apply(null, args);
        return resolve(ret2 !== UNDEFINED && ret2._spreadus_ ? ret2 : [ret2]);
      });
    };
    return p;
  }
  function resolve(value) {
    return import_bluebird.default.resolve(value);
  }
  function reject(reason) {
    return import_bluebird.default.reject(reason);
  }
  function harvest(outcomes) {
    return import_bluebird.default.settle(outcomes).then(function(results) {
      if (results.length === 0) {
        return reject("** NOT FOUND **");
      }
      var solved = [], failed = [];
      for (var i = 0; i < results.length; i++) {
        if (results[i].isResolved()) {
          solved.push(results[i].value());
        } else {
          failed.push(results[i].reason());
        }
      }
      return solved.length ? solved : failed;
    });
  }
  function createRecordBlockTable() {
    var pos = 0, arr;
    return {
      // Allocate required ArrayBuffer for storing record block table, where len is number of record blocks.
      alloc: function(len) {
        arr = new Uint32Array(len * 2);
      },
      // Store offset pair value (compressed & decompressed) for a record block
      // NOTE: offset_comp is absolute offset counted from start of mdx/mdd file.
      put: function(offset_comp, offset_decomp) {
        arr[pos++] = offset_comp;
        arr[pos++] = offset_decomp;
      },
      // Given offset of a keyword after decompression, return a record block info containing it, else undefined if not found.
      find: function(keyAt) {
        var hi = (arr.length >> 1) - 1, lo = 0, i = lo + hi >> 1, val = arr[(i << 1) + 1];
        if (keyAt > arr[(hi << 1) + 1] || keyAt < 0) {
          return;
        }
        while (true) {
          if (hi - lo <= 1) {
            if (i < hi) {
              return {
                block_no: i,
                comp_offset: arr[i <<= 1],
                comp_size: arr[i + 2] - arr[i],
                decomp_offset: arr[i + 1],
                decomp_size: arr[i + 3] - arr[i + 1]
              };
            } else {
              return;
            }
          }
          keyAt < val ? hi = i : lo = i;
          i = lo + hi >> 1;
          val = arr[(i << 1) + 1];
        }
      }
    };
  }
  function isTrue(v) {
    v = ((v || false) + "").toLowerCase();
    return v === "yes" || v === "true";
  }
  function parse_mdict(file, ext) {
    var KEY_INDEX, RECORD_BLOCK_TABLE = createRecordBlockTable();
    var attrs = {}, _v2, _bpu, _tail, _decoder, _decryptors = [false, false], _searchTextLen, _readShort = function(scanner) {
      return scanner.readUint8();
    }, _readNum = function(scanner) {
      return scanner.readInt();
    }, _checksum_v2 = function() {
    }, _adaptKey = function(key) {
      return key;
    }, _slice = sliceThen.bind(null, file);
    function config() {
      attrs.Encoding = attrs.Encoding || "UTF-16";
      _searchTextLen = attrs.Encoding === "UTF-16" ? function(dv, offset) {
        offset = offset;
        var mark = offset;
        let uint16 = dv.getUint16(offset);
        while (uint16) {
          offset += _bpu;
          uint16 = dv.getUint16(offset);
        }
        return offset - mark;
      } : function(dv, offset) {
        offset = offset;
        var mark = offset;
        let uint8 = dv.getUint8(offset++);
        while (uint8) {
          uint8 = dv.getUint8(offset++);
        }
        return offset - mark - 1;
      };
      _decoder = new TextDecoder(attrs.Encoding || "UTF-16LE");
      _bpu = attrs.Encoding === "UTF-16" ? 2 : 1;
      if (parseInt(attrs.GeneratedByEngineVersion, 10) >= 2) {
        _v2 = true;
        _tail = _bpu;
        _readNum = function(scanner) {
          return scanner.forward(4), scanner.readInt();
        };
        _readShort = function(scanner) {
          return scanner.readUint16();
        };
        _checksum_v2 = function(scanner) {
          return scanner.checksum();
        };
      } else {
        _tail = 0;
      }
      if (attrs.Encrypted & 2) {
        _decryptors[1] = decrypt;
      }
      var regexp = REGEXP_STRIPKEY[ext];
      if (isTrue(attrs.KeyCaseSensitive)) {
        _adaptKey = isTrue(attrs.StripKey) ? function(key) {
          return key.replace(regexp, "$1");
        } : function(key) {
          return key;
        };
      } else {
        _adaptKey = isTrue(attrs.StripKey || (_v2 ? "" : "yes")) ? function(key) {
          return key.toLowerCase().replace(regexp, "$1");
        } : function(key) {
          return key.toLowerCase();
        };
      }
    }
    function Scanner(buf, len) {
      var offset = 0, dv = new DataView(buf);
      var methods = {
        // target data size in bytes
        size: function() {
          return len || buf.byteLength;
        },
        // update offset to new position
        forward: function(len2) {
          return offset += len2;
        },
        // return current offset
        offset: function() {
          return offset;
        },
        // MDict file format uses big endian to store number
        // 32-bit unsigned int
        readInt: function() {
          return conseq(dv.getUint32(offset, false), this.forward(4));
        },
        readUint16: function() {
          return conseq(dv.getUint16(offset, false), this.forward(2));
        },
        readUint8: function() {
          return conseq(dv.getUint8(offset, false), this.forward(1));
        },
        // Read a "short" number representing keyword text size, 8-bit for version < 2, 16-bit for version >= 2
        readShort: function() {
          return _readShort(this);
        },
        // Read a number representing offset or data block size, 16-bit for version < 2, 32-bit for version >= 2
        readNum: function() {
          return _readNum(this);
        },
        readUTF16: function(len2) {
          return conseq(UTF_16LE.decode(new Uint8Array(buf, offset, len2)), this.forward(len2));
        },
        // Read data to an Uint8Array and decode it to text with specified encoding.
        // Text length in bytes is determined by searching terminated NUL.
        // NOTE: After decoding the text, it is need to forward extra "tail" bytes according to specified encoding.
        readText: function() {
          var len2 = _searchTextLen(dv, offset);
          return conseq(_decoder.decode(new Uint8Array(buf, offset, len2)), this.forward(len2 + _bpu));
        },
        // Read data to an Uint8Array and decode it to text with specified encoding.
        // @param len length in basic unit, need to multiply byte per unit to get length in bytes
        // NOTE: After decoding the text, it is need to forward extra "tail" bytes according to specified encoding.
        readTextSized: function(len2) {
          len2 *= _bpu;
          return conseq(_decoder.decode(new Uint8Array(buf, offset, len2)), this.forward(len2 + _tail));
        },
        // Skip checksum, just ignore it anyway.
        checksum: function() {
          this.forward(4);
        },
        // Version >= 2.0 only
        checksum_v2: function() {
          return _checksum_v2(this);
        },
        // Read data block of keyword index, key block or record content.
        // These data block are maybe in compressed (gzip or lzo) format, while keyword index maybe be encrypted.
        // @see https://github.com/zhansliu/writemdict/blob/master/fileformat.md#compression (with typo mistake)
        readBlock: function(len2, expectedBufSize, decryptor) {
          var comp_type = dv.getUint8(offset, false);
          if (comp_type === 0) {
            if (_v2) {
              this.forward(8);
            }
            return this;
          } else {
            offset += 8;
            len2 -= 8;
            var tmp = new Uint8Array(buf, offset, len2);
            if (decryptor) {
              var passkey = new Uint8Array(8);
              passkey.set(new Uint8Array(buf, offset - 4, 4));
              passkey.set([149, 54, 0, 0], 4);
              tmp = decryptor(tmp, passkey);
            }
            tmp = comp_type === 2 ? pako.inflate(tmp) : minilzo_decompress_default.decompress(tmp, expectedBufSize, 1308672);
            this.forward(len2);
            return Scanner(tmp.buffer, tmp.length);
          }
        },
        // Read raw data as Uint8Array from current offset with specified length in bytes
        readRaw: function(len2) {
          return conseq(new Uint8Array(buf, offset, len2), this.forward(len2 === UNDEFINED ? buf.length - offset : len2));
        }
      };
      return Object.create(methods);
    }
    function read_file_head(input) {
      return Scanner(input).readInt();
    }
    function read_header_sect(input, len) {
      var scanner = Scanner(input), header_str = scanner.readUTF16(len).replace(/\0$/, "");
      var xml = parseXml(header_str).querySelector("Dictionary, Library_Data").attributes;
      for (var i = 0, item; i < xml.length; i++) {
        item = xml.item(i);
        attrs[item.nodeName] = item.nodeValue;
      }
      attrs.Encrypted = parseInt(attrs.Encrypted, 10) || 0;
      log("dictionary attributes: ", attrs);
      config();
      return spreadus(len + 4, input);
    }
    function read_keyword_summary(input, offset) {
      var scanner = Scanner(input);
      scanner.forward(offset);
      return {
        num_blocks: scanner.readNum(),
        num_entries: scanner.readNum(),
        key_index_decomp_len: _v2 && scanner.readNum(),
        // Ver >= 2.0 only
        key_index_comp_len: scanner.readNum(),
        key_blocks_len: scanner.readNum(),
        chksum: scanner.checksum_v2(),
        // extra field
        len: scanner.offset() - offset
        // actual length of keyword section, varying with engine version attribute
      };
    }
    function read_keyword_index(input, keyword_summary) {
      var scanner = Scanner(input).readBlock(keyword_summary.key_index_comp_len, keyword_summary.key_index_decomp_len, _decryptors[1]), keyword_index = Array(keyword_summary.num_blocks), offset = 0;
      for (var i = 0, size; i < keyword_summary.num_blocks; i++) {
        keyword_index[i] = {
          num_entries: conseq(scanner.readNum(), size = scanner.readShort()),
          // UNUSED, can be ignored
          //          first_size:  size = scanner.readShort(),
          first_word: conseq(scanner.readTextSized(size), size = scanner.readShort()),
          // UNUSED, can be ignored
          //          last_size:   size = scanner.readShort(),
          last_word: scanner.readTextSized(size),
          comp_size: size = scanner.readNum(),
          decomp_size: scanner.readNum(),
          // extra fields
          offset,
          // offset of the first byte for the target key block in mdx/mdd file
          index: i
          // index of this key index, used to search previous/next block
        };
        offset += size;
      }
      return spreadus(keyword_summary, keyword_index);
    }
    function read_key_block(scanner, kdx) {
      var scanner = scanner.readBlock(kdx.comp_size, kdx.decomp_size);
      for (var i = 0; i < kdx.num_entries; i++) {
        var kk = [scanner.readNum(), scanner.readText()];
      }
    }
    function willScanKeyTable(slicedKeyBlock2, num_entries, keyword_index, delay) {
      slicedKeyBlock2.delay(delay).then(function(input) {
        log("scan key table...");
        var scanner = Scanner(input);
        for (var i = 0, size = keyword_index.length; i < size; i++) {
          read_key_block(scanner, keyword_index[i]);
        }
        log("KEY_TABLE loaded.");
      });
    }
    function read_record_summary(input, pos2) {
      var scanner = Scanner(input), record_summary = {
        num_blocks: scanner.readNum(),
        num_entries: scanner.readNum(),
        index_len: scanner.readNum(),
        blocks_len: scanner.readNum(),
        // extra field
        len: scanner.offset()
        // actual length of record section (excluding record block index), varying with engine version attribute
      };
      record_summary.block_pos = pos2 + record_summary.index_len + record_summary.len;
      return record_summary;
    }
    function read_record_block(input, record_summary) {
      var scanner = Scanner(input), size = record_summary.num_blocks, record_index = Array(size), p0 = record_summary.block_pos, p1 = 0;
      RECORD_BLOCK_TABLE.alloc(size + 1);
      for (var i = 0, rdx; i < size; i++) {
        record_index[i] = rdx = {
          comp_size: scanner.readNum(),
          decomp_size: scanner.readNum()
        };
        RECORD_BLOCK_TABLE.put(p0, p1);
        p0 += rdx.comp_size;
        p1 += rdx.decomp_size;
      }
      RECORD_BLOCK_TABLE.put(p0, p1);
    }
    function read_definition(input, block, keyinfo) {
      var scanner = Scanner(input).readBlock(block.comp_size, block.decomp_size);
      scanner.forward(keyinfo.offset - block.decomp_offset);
      return scanner.readText();
    }
    function followLink(definition, lookup) {
      return definition.substring(0, 8) !== "@@@LINK=" ? definition : lookup(definition.substring(8));
    }
    function read_object(input, block, keyinfo) {
      if (input.byteLength > 0) {
        var scanner = Scanner(input).readBlock(block.comp_size, block.decomp_size);
        scanner.forward(keyinfo.offset - block.decomp_offset);
        return scanner.readRaw(keyinfo.size);
      } else {
        throw "* OUT OF FILE RANGE * " + keyinfo + " @offset=" + block.comp_offset;
      }
    }
    function findWord(keyinfo) {
      var block = RECORD_BLOCK_TABLE.find(keyinfo.offset);
      return _slice(block.comp_offset, block.comp_size).exec(read_definition, block, keyinfo).spread(function(definition) {
        return resolve(followLink(definition, LOOKUP.mdx));
      });
    }
    function findResource(keyinfo) {
      var block = RECORD_BLOCK_TABLE.find(keyinfo.offset);
      return _slice(block.comp_offset, block.comp_size).exec(read_object, block, keyinfo).spread(function(blob) {
        return resolve(blob);
      });
    }
    var slicedKeyBlock, _cached_keys, _trail, mutual_ticket = 0;
    function reduce(arr, phrase) {
      var len = arr.length;
      if (len > 1) {
        len = len >> 1;
        return phrase > _adaptKey(arr[len - 1].last_word) ? reduce(arr.slice(len), phrase) : reduce(arr.slice(0, len), phrase);
      } else {
        return arr[0];
      }
    }
    function shrink(arr, phrase) {
      var len = arr.length, sub;
      if (len > 1) {
        len = len >> 1;
        var key = _adaptKey(arr[len]);
        if (phrase < key) {
          sub = arr.slice(0, len);
          sub.pos = arr.pos;
        } else {
          sub = arr.slice(len);
          sub.pos = (arr.pos || 0) + len;
        }
        return shrink(sub, phrase);
      } else {
        return (arr.pos || 0) + (phrase <= _adaptKey(arr[0]) ? 0 : 1);
      }
    }
    function loadKeys(kdx) {
      if (_cached_keys && _cached_keys.pilot === kdx.first_word) {
        return resolve(_cached_keys.list);
      } else {
        return slicedKeyBlock.then(function(input) {
          var scanner = Scanner(input), list = Array(kdx.num_entries);
          scanner.forward(kdx.offset);
          scanner = scanner.readBlock(kdx.comp_size, kdx.decomp_size);
          for (var i = 0; i < kdx.num_entries; i++) {
            var offset = scanner.readNum();
            list[i] = new Object(scanner.readText());
            list[i].offset = offset;
            if (i > 0) {
              list[i - 1].size = offset - list[i - 1].offset;
            }
          }
          _cached_keys = { list, pilot: kdx.first_word };
          return list;
        });
      }
    }
    function seekVanguard(phrase) {
      phrase = _adaptKey(phrase);
      var kdx = reduce(KEY_INDEX, phrase);
      if (phrase <= _adaptKey(kdx.last_word)) {
        var index = kdx.index - 1, prev;
        while (prev = KEY_INDEX[index]) {
          if (_adaptKey(prev.last_word) !== _adaptKey(kdx.last_word)) {
            break;
          }
          kdx = prev;
          index--;
        }
      }
      return loadKeys(kdx).then(function(list) {
        var idx = shrink(list, phrase);
        while (idx > 0) {
          if (_adaptKey(list[--idx]) !== _adaptKey(phrase)) {
            idx++;
            break;
          }
        }
        return [kdx, Math.min(idx, list.length - 1), list];
      });
    }
    function appendMore(word, list, nextKdx, expectedSize, filter, ticket) {
      if (ticket !== mutual_ticket) {
        throw "force terminated";
      }
      if (filter) {
        if (_trail.count < expectedSize && nextKdx && nextKdx.first_word.substr(0, word.length) === word) {
          return loadKeys(nextKdx).delay(30).then(function(more) {
            log(nextKdx);
            _trail.offset = 0;
            _trail.block = nextKdx.index;
            Array.prototype.push.apply(list, more.filter(filter, _trail));
            return appendMore(word, list, KEY_INDEX[nextKdx.index + 1], expectedSize, filter, ticket);
          });
        } else {
          if (list.length === 0) {
            _trail.exhausted = true;
          }
          return resolve(list);
        }
      } else {
        var shortage = expectedSize - list.length;
        if (shortage > 0 && nextKdx) {
          console.log("go next", nextKdx);
          _trail.block = nextKdx.index;
          return loadKeys(nextKdx).then(function(more) {
            _trail.offset = 0;
            _trail.pos = Math.min(shortage, more.length);
            Array.prototype.push.apply(list, more.slice(0, shortage));
            console.log("$$ " + more[shortage - 1], shortage);
            return appendMore(word, list, KEY_INDEX[nextKdx.index + 1], expectedSize, filter, ticket);
          });
        } else {
          if (_trail.pos > expectedSize) {
            _trail.pos = expectedSize;
          }
          list = list.slice(0, expectedSize);
          _trail.count = list.length;
          _trail.total += _trail.count;
          return resolve(list);
        }
      }
    }
    function followUp() {
      var kdx = KEY_INDEX[_trail.block];
      return loadKeys(kdx).then(function(list) {
        return [kdx, Math.min(_trail.offset + _trail.pos, list.length - 1), list];
      });
    }
    function matchKeys(phrase, expectedSize, follow) {
      expectedSize = Math.max(expectedSize || 0, 10);
      var str = phrase.trim().toLowerCase(), m = /([^?*]+)[?*]+/.exec(str), word;
      if (m) {
        word = m[1];
        var wildcard = new RegExp("^" + str.replace(/([\.\\\+\[\^\]\$\(\)])/g, "\\$1").replace(/\*+/g, ".*").replace(/\?/g, ".") + "$"), tester = phrase[phrase.length - 1] === " " ? function(s) {
          return wildcard.test(s);
        } : function(s) {
          return wildcard.test(s) && !/ /.test(s);
        }, filter = function(s, i) {
          if (_trail.count < expectedSize && tester(s)) {
            _trail.count++;
            _trail.total++;
            _trail.pos = i + 1;
            return true;
          }
          return false;
        };
      } else {
        word = phrase.trim();
      }
      if (_trail && _trail.phrase !== phrase) {
        follow = false;
      }
      if (follow && _trail && _trail.exhausted) {
        return resolve([]);
      }
      var startFrom = follow && _trail ? followUp() : seekVanguard(word);
      return startFrom.spread(function(kdx, idx, list) {
        console.log("start  ", kdx);
        list = list.slice(idx);
        _trail = {
          phrase,
          block: kdx.index,
          offset: idx,
          pos: list.length,
          count: 0,
          total: follow ? _trail && _trail.total || 0 : 0
        };
        if (filter) {
          list = list.filter(filter, _trail);
        }
        return appendMore(word, list, KEY_INDEX[kdx.index + 1], expectedSize, filter, ++mutual_ticket).then(function(result) {
          if (_trail.block === KEY_INDEX.length - 1) {
            if (_trail.offset + _trail.pos >= KEY_INDEX[_trail.block].num_entries) {
              _trail.exhausted = true;
              console.log("EXHAUSTED!!!!");
            }
          }
          console.log("trail: ", _trail);
          return result;
        });
      });
    }
    ;
    function matchOffset(list, offset) {
      return list.some(function(el) {
        return el.offset === offset ? list = [el] : false;
      }) ? list : [];
    }
    var LOOKUP = {
      /**
       * @param query
       *          String
       *          {phrase: .., max: .., follow: true} object
       */
      mdx: function(query) {
        if (typeof query === "string" || query instanceof String) {
          _trail = null;
          var word = query.trim().toLowerCase(), offset = query.offset;
          return seekVanguard(word).spread(function(kdx, idx, list) {
            list = list.slice(idx);
            if (offset !== UNDEFINED) {
              list = matchOffset(list, offset);
            } else {
              list = list.filter(function(el) {
                return el.toLowerCase() === word;
              });
            }
            return harvest(list.map(findWord));
          });
        } else {
          return matchKeys(query.phrase, query.max, query.follow);
        }
      },
      // TODO: chain multiple mdd file
      mdd: function(phrase) {
        var word = phrase.trim().toLowerCase();
        word = "\\" + word.replace(/(^[/\\])|([/]$)/, "");
        word = word.replace(/\//g, "\\");
        return seekVanguard(word).spread(function(kdx, idx, list) {
          return list.slice(idx).filter(function(one) {
            return one.toLowerCase() === word;
          });
        }).then(function(candidates) {
          if (candidates.length === 0) {
            throw "*RESOURCE NOT FOUND* " + phrase;
          } else {
            return findResource(candidates[0]);
          }
        });
      }
    };
    log("start to load " + file.name);
    var pos = 0;
    return _slice(pos, 4).exec(read_file_head).spread(function(len) {
      pos += 4;
      return _slice(pos, len + 48).exec(read_header_sect, len);
    }).spread(function(header_remain_len, input) {
      pos += header_remain_len;
      return read_keyword_summary(input, header_remain_len);
    }).then(function(keyword_summary) {
      log(keyword_summary);
      pos += keyword_summary.len;
      return _slice(pos, keyword_summary.key_index_comp_len).exec(read_keyword_index, keyword_summary);
    }).spread(function(keyword_summary, keyword_index) {
      pos += keyword_summary.key_index_comp_len;
      slicedKeyBlock = _slice(pos, keyword_summary.key_blocks_len);
      pos += keyword_summary.key_blocks_len;
      KEY_INDEX = keyword_index;
    }).then(function() {
      return _slice(pos, 32).exec(read_record_summary, pos);
    }).spread(function(record_summary) {
      log(record_summary);
      pos += record_summary.len;
      return _slice(pos, record_summary.index_len).exec(read_record_block, record_summary);
    }).spread(function() {
      log("-- parse done --", file.name);
      LOOKUP[ext].description = attrs.Description;
      return resolve(LOOKUP[ext]);
    });
  }
  function load(files) {
    var resources = [];
    Array.prototype.forEach.call(files, function(f) {
      var ext = getExtension(f.name, "mdx");
      resources.push(resources[ext] = parse_mdict(f, ext));
    });
    return import_bluebird.default.all(resources).then(function() {
      return resolve(resources);
    });
  }

  // ../../../../../../Temp/phonics-mdict-inspect/goworks/bundle/browser-entry.js
  window.PhonicsLocalMdict = { load };
})();
/*! Bundled license information:

bluebird/js/browser/bluebird.js:
  (* @preserve
   * The MIT License (MIT)
   * 
   * Copyright (c) 2013-2018 Petka Antonov
   * 
   * Permission is hereby granted, free of charge, to any person obtaining a copy
   * of this software and associated documentation files (the "Software"), to deal
   * in the Software without restriction, including without limitation the rights
   * to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
   * copies of the Software, and to permit persons to whom the Software is
   * furnished to do so, subject to the following conditions:
   * 
   * The above copyright notice and this permission notice shall be included in
   * all copies or substantial portions of the Software.
   * 
   * THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
   * IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
   * FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT.  IN NO EVENT SHALL THE
   * AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
   * LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
   * OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN
   * THE SOFTWARE.
   * 
   *)

pako/dist/pako.esm.mjs:
  (*! pako 2.2.0 https://github.com/nodeca/pako @license (MIT AND Zlib) *)
*/

