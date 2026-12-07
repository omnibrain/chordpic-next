import {
  createPageMetadata,
  type LocalizedPageProps,
} from "@/services/app-metadata";

import Image from "next/image";

import barreAnimation from "@/public/images/help/barre.webp";
import editColorsAnimation from "@/public/images/help/edit-colors.webp";
import editShapesAnimation from "@/public/images/help/edit-shapes.webp";
import editTextAnimation from "@/public/images/help/edit-text.webp";
import labelsAnimation from "@/public/images/help/labels.webp";
import sampleChord from "@/public/images/help/sample-chord.png";
import silentStringsAnimation from "@/public/images/help/silentstrings.webp";
import toggleAnimation from "@/public/images/help/toggle.webp";
import { createLocalizedT, Language } from "@magic-translate/react-ssr";
import { translate } from "@/utils/translate";

export async function generateMetadata({ params }: LocalizedPageProps) {
  const { locale } = await params;
  return createPageMetadata(locale, "/help", {
    title: "Help",
    description:
      "Learn how to create guitar chord diagrams with ChordPic. Don't worry, it's super easy!",
  });
}

// The recordings are screenshots of the light theme, so frame them like cards in both themes.
const animationClassName = "my-0 w-full max-w-3xl rounded-xl border shadow-sm";

export default async function HelpPage({ params }: LocalizedPageProps) {
  const { locale } = await params;
  const { T, t } = createLocalizedT(
    async (language, text, options) =>
      language === Language.EN
        ? text
        : (await translate(language, text, options)) || text,
    locale,
  );

  // Batch attribute translations; the body uses async Server Components.
  const [
    fingersAlt,
    stringsAlt,
    barreAlt,
    textAlt,
    colorsAlt,
    shapesAlt,
    labelsAlt,
    chartAlt,
  ] = await Promise.all([
    t("Example of adding and removing fingers"),
    t("Example of switching a string between open, muted and hidden"),
    t("Example of adding and removing a barre chord"),
    t("Example of adding and editing text on fingers and barre chords"),
    t("Example of changing colors of fingers and barre chords"),
    t("Example of changing the shape of a finger"),
    t("Example of adding labels to strings"),
    t("Example chord chart"),
  ]);

  return (
    <article className="prose prose-zinc max-w-none dark:prose-invert prose-headings:font-heading prose-a:underline-offset-4">
      <h1>
        <T>Help</T>
      </h1>
      <p>
        <T>
          If you haven&apos;t figured it out already, here&apos;s how you create
          a chord chart and then save it as a PNG or SVG image. Don&apos;t
          worry, it&apos;s super simple!
        </T>
      </p>
      <p>
        <T>
          ChordPic has 3 main sections: The <em>Editor</em>, the <em>Result</em>{" "}
          and the <em>Download, Save and Share</em> section.
        </T>
      </p>
      <p>
        <T>
          As the name suggests, in the editor section you edit you chord chart.
          Every change of the chord chart is done in this section! More on this
          section later.
        </T>
      </p>
      <p>
        <T>In the Result section you can see a preview of your chord chart.</T>
      </p>
      <p>
        <T>
          The download, save and share section allows you to download your chart
          in different formats, save it to your account and share it on
          different platforms.
        </T>
      </p>
      <p>
        <T>
          Don&apos;t want to start from scratch? Use <em>Find a chord</em> to
          search for a chord like Am7 or D/F# for guitar or ukulele and load it
          into the editor with a single click.
        </T>
      </p>
      <h2 id="the-editor">
        <T>The Editor</T>
      </h2>
      <p>
        <T>
          <strong>Adding / removing fingers</strong>: Simply click anywhere you
          want the finger to appear. To remove the finger, just click on it
          again and it will disappear.
        </T>
      </p>
      <div className="flex justify-center">
        <Image
          src={toggleAnimation}
          unoptimized
          className={animationClassName}
          alt={fingersAlt}
        />
      </div>
      <p>
        <T>
          <strong>Open, muted and hidden strings</strong>: If there is no finger
          on a string, an &apos;O&apos; automatically appears above the string
          (open string). Click on the &apos;O&apos; to change it to an
          &apos;X&apos; (don&apos;t play that string). Click once more to hide
          the marker completely, which is handy for scale and pattern diagrams.
          Another click brings back the &apos;O&apos;.
        </T>
      </p>
      <div className="flex justify-center">
        <Image
          src={silentStringsAnimation}
          unoptimized
          className={animationClassName}
          alt={stringsAlt}
        />
      </div>
      <p>
        <T>
          <strong>Adding a barre chord</strong>: To add a barre chord, you can
          simply connect the strings with the mouse or if you&apos;re on mobile
          you can swipe from one string to another with your finger. To remove
          the barre chord, click on it. This leaves a single finger where you
          clicked, which you can remove with another click.
        </T>
      </p>
      <div className="flex justify-center">
        <Image
          src={barreAnimation}
          unoptimized
          className={animationClassName}
          alt={barreAlt}
        />
      </div>
      <p>
        <T>
          <strong>Adding text to fingers and barre chords</strong>: To add text
          to any finger or barre chord, first click the &quot;Edit Text&quot;
          button at the bottom of the editor to reveal a text field on top of
          each finger and barre chord. You can now simply add or edit any text,
          like finger numbers or note names. Open and muted strings get a text
          field too. When you&apos;re done, click the &quot;Edit Fingers&quot;
          button to continue placing fingers.
        </T>
      </p>
      <div className="flex justify-center">
        <Image
          src={editTextAnimation}
          unoptimized
          className={animationClassName}
          alt={textAlt}
        />
      </div>
      <p>
        <T>
          <strong>Changing colors of fingers and barre chords</strong>: Changing
          colors of fingers and barre chords works just like editing text. After
          you added your fingers and barre chords click on the &quot;Edit
          Colors&quot; button at the bottom of the editor section. After that,
          click on any finger, barre chord or open/muted string marker to reveal
          a color picker where you can pick your desired color.
        </T>
      </p>
      <div className="flex justify-center">
        <Image
          src={editColorsAnimation}
          unoptimized
          className={animationClassName}
          alt={colorsAlt}
        />
      </div>
      <p>
        <T>
          <strong>Changing the shapes of fingers</strong>: After you added your
          fingers to the fret board click the &quot;Edit Shapes&quot; button at
          the bottom of the editor section. After that, click on any finger to
          change its shape. To revert the shape to a circle, keep clicking the
          finger until the shape is a circle again.
        </T>
      </p>
      <div className="flex justify-center">
        <Image
          src={editShapesAnimation}
          unoptimized
          className={animationClassName}
          alt={shapesAlt}
        />
      </div>
      <p>
        <T>
          <strong>Adding labels to strings</strong>: To label the strings (for
          example with the tuning), enter any letters or numbers in the fields
          below the strings. By default the strings are not labelled.
        </T>
      </p>

      <div className="flex justify-center">
        <Image
          src={labelsAnimation}
          unoptimized
          className={animationClassName}
          alt={labelsAlt}
        />
      </div>
      <p>
        <T>
          <strong>Starting over</strong>: The trash can button in the top right
          corner of the editor resets the chord.
        </T>
      </p>
      <h2 id="the-result-section">
        <T>The Result Section</T>
      </h2>
      <p>
        <T>
          The result section gives you a preview of what your chart image will
          look like. All changes made in the editor section are immediately
          visible in the result section. With the buttons in the top right
          corner you can listen to the chord, flip it for left-handed players or
          rotate the diagram. Sample chart:
        </T>
      </p>
      <div className="flex justify-center">
        <Image
          src={sampleChord}
          width={300}
          className="rounded-lg bg-white p-2"
          alt={chartAlt}
        />
      </div>
      <h2 id="the-download-sharing-section">
        <T>The Download, Save &amp; Share Section</T>
      </h2>
      <p>
        <T>
          In the download section you can download your chord chart as an image.
          You can export the image as an SVG or PNG image. PNG images come in
          four sizes: small, medium, large and huge. The width of each size
          always stays the same, the height depends on what your chart looks
          like.
        </T>
      </p>
      <p>
        <T>
          With &quot;Save to my chords&quot; you can save the chord to your
          account and find it again under <em>My chords</em>. Free accounts can
          save up to 3 chords, Pro accounts as many as they like.
        </T>
      </p>
      <p>
        <T>
          In the share section you can generate a link that you can share with
          other people. All your settings and the whole chart are saved{" "}
          <em>in that link</em>. The sharing section also allows you to share
          your charts on many different platforms or messengers.
        </T>
      </p>
    </article>
  );
}
