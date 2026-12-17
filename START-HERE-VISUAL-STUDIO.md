# Fixing the XML/markup errors

Messages such as `Entity 'family' not defined`, `Expecting end tag </img>`, and `Missing attribute value on attribute 'hidden'` strongly suggest HTML is being processed by an XML parser. They do not by themselves establish a C# build error.

## Open a clean project

1. Stop the running application and close the current solution.
2. Extract this ZIP into a NEW folder. Keep any existing edited folder separately.
3. Open **ChristopherJnrPortfolio.sln** through **File > Open > Project/Solution**.
4. Expand **wwwroot** in Solution Explorer.
5. Right-click **index.html**, select **Open With...**, choose **HTML Editor** (or the available HTML/Web Forms editor), then **Set as Default** and **Open**. Editor names vary by Visual Studio installation. Do not select XML Editor for this file.
6. If no HTML editor is available, install the **ASP.NET and web development** workload through Visual Studio Installer. **Source Code (Text) Editor** can also display the file while you repair the editor association.
7. Select **Build > Rebuild Solution**, then run the **ChristopherJnrPortfolio** profile using Ctrl+F5.

## Keep each language in its own file

| File | Expected opening content |
| --- | --- |
| `ChristopherJnrPortfolio.csproj` | `<Project Sdk="Microsoft.NET.Sdk.Web">` |
| `wwwroot/index.html` | `<!DOCTYPE html>` followed by `<html lang="en">` |
| `Program.cs` | C# `using` statements |
| `wwwroot/portfolio.css` | CSS rules and font imports |
| `wwwroot/portfolio.js` | JavaScript |

Do not paste the HTML into the `.csproj`, `.sln`, `Program.cs`, a `.xml` file or a XAML file. Open the supplied solution directly.

## What changed in this package

The original inline styles and scripts have been moved into `wwwroot/portfolio.css` and `wwwroot/portfolio.js`. Stylesheet/script loading order is preserved. The HTML is split across lines and begins with the standard HTML5 doctype. Void elements now use self-closing syntax, all boolean attributes have explicit values, and text ampersands are escaped. The file has also passed an XML well-formedness check, while remaining served as HTML. The design, content and interactions have not intentionally changed.

## If the errors continue

In **View > Error List**, check the **File** column. Send the filename, the first few errors with line numbers, and a screenshot showing the editor tab. If the errors point to the `.csproj`, inspect that file's first line and re-extract a clean copy if it contains HTML. If they point to `index.html`, check its editor association and real file extension. Enable **View > Show > File name extensions** in Windows File Explorer to spot a name such as `index.html.xml`.

This C# project targets .NET 10 and needs Visual Studio 2026 with the .NET 10 SDK and ASP.NET workload. These editor changes do not substitute for installing the required SDK.
