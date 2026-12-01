# RootMyTV v53

RootMyTV v53 is an exploit targeting EOL devices running 32-bit Chromium 53, as found in webOS 4.x (and some 4.x devices that got a 5.x update).

Unlike prior RootMyTV releases, v53 works by exploiting the browser engine itself, using CVE-2017-5070.

After getting native code exec, we deploy [faultmanager-autoroot](https://github.com/throwaway96/faultmanager-autoroot), which elevates to root and installs the homebrew channel.


### CVE-2017-5070

Some learning resources:

https://projectzero.google/2021/01/in-wild-series-chrome-exploits.html

https://issues.chromium.org/issues/40087661

### CVE-2018-18281 (no longer used here, TODO: remove)

https://projectzero.google/2019/01/taking-page-from-kernels-book-tlb-issue.html

https://project-zero.issues.chromium.org/issues/42450763
