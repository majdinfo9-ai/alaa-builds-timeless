import { Link } from "@tanstack/react-router";
import { Lines } from "@/components/Lines";

export function About() {
  return (
    <section id="about" className="bg-paper">
      <div className="wrap pt-14 md:pt-24">
        <p className="max-w-[52rem] text-[1.35rem] font-semibold leading-[1.9] md:text-[1.9rem]">
          نبني مشاريع تجمع بين الدقة الهندسية، جودة التنفيذ، والتصميم المدروس منذ أكثر من خمسة عشر
          عاماً.
        </p>
        <div className="mt-8 flex flex-wrap items-center gap-x-8 gap-y-3">
          <Link to="/" hash="contact" className="btn">
            تواصل معنا
          </Link>
          <Link to="/" hash="projects" className="btn btn-line">
            استعرض مشاريعنا
          </Link>
        </div>
      </div>

      <div className="wrap pb-24 pt-28 md:pb-40 md:pt-52">
        <Lines
          className="display-xl"
          lines={["خمسة عشر عاماً", <span className="thin">من بناء ما يبقى.</span>]}
        />
        <div className="mt-10 grid gap-10 md:mt-20 md:grid-cols-12">
          <div className="space-y-6 md:col-span-6 md:col-start-7">
            <p>
              نحن فريق من المهندسين والمصممين والمنفذين نجمع بين حرفية التصميم وصرامة الهندسة.
              انطلقنا عام 2010 برؤية بسيطة: أن نبني بجودة تُشعِر أصحابها بالفخر بعد عقود.
            </p>
            <p>
              ننفّذ الفلل السكنية الفاخرة، المباني التجارية، والمنشآت الحكومية بمعايير تصميم مدروسة،
              وحلول إنشائية تُختار بعناية، وإدارة موقع دقيقة تحترم الوقت والميزانية.
            </p>
            <p>لا نتعامل مع أي مشروع كصفقة، بل كأثرٍ سيُقرأ لاحقاً في المكان الذي نبنيه.</p>
          </div>
        </div>

        <h2 className="mt-28 max-w-4xl text-[1.35rem] font-semibold leading-[1.8] md:mt-48 md:text-[1.9rem]">
          نعمل وفق مبادئ لا تتغيّر مع تغيّر السوق.
        </h2>
        <div className="mt-10 grid gap-14 md:mt-16 md:grid-cols-2 md:gap-20">
          <div>
            <h3 className="display-md">الرؤية</h3>
            <p className="mt-3 max-w-xl">
              أن نكون المرجع الأول في المملكة لمشاريع البناء التي تجمع بين الجمال المعماري والدقة
              الإنشائية، وأن يُقاس عملنا بأثره الذي يبقى لعقود.
            </p>
          </div>
          <div>
            <h3 className="display-md">الرسالة</h3>
            <p className="mt-3 max-w-xl">
              نبني بمنهجية هندسية واضحة، بمواد مختارة، وبفريقٍ يحترم الوقت والميزانية والوعد. نسلّم
              عميلنا مشروعاً يفوق ما توقّعه.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
